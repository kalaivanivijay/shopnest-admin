import { CommonModule } from '@angular/common';
import { Component, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { LiveTrackingOrder, MasterDataService } from '../../../core/services/master-data.service';

const iconRetinaUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';
const iconUrl       = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const shadowUrl     = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';
const DefaultIcon   = L.icon({ iconRetinaUrl, iconUrl, shadowUrl, iconSize:[25,41], iconAnchor:[12,41], popupAnchor:[1,-34], shadowSize:[41,41] });
L.Marker.prototype.options.icon = DefaultIcon;

@Component({
  selector: 'app-tracking',
  imports: [CommonModule, RouterLink],
  templateUrl: './tracking.html',
  styleUrl: './tracking.scss',
})
export class Tracking implements OnInit, OnDestroy {

  private masterData = inject(MasterDataService);
  private prevPositions: Map<string, { lat: number; lng: number }> = new Map();

  orders          = signal<LiveTrackingOrder[]>([]);
  selectedOrder   = signal<LiveTrackingOrder | null>(null);
  filterStatus    = signal<string>('all');
  sidebarVisible  = signal<boolean>(true);
  deviationAlerts = signal<Map<string, string | null>>(new Map());
  isFullscreen    = signal<boolean>(true);

  currentView         = signal<'admin' | 'customer'>('admin');
  customerViewOrder   = signal<LiveTrackingOrder | null>(null);
  customerStatusSteps = signal<any[]>([]);

  private map!: L.Map;
  private customerMap!: L.Map;
  private customerVehicleMarker!: L.Marker;
  private customerTravelledLine!: L.Polyline;
  private customerIntervalId: any;
  private customerPrevPosition: { lat: number; lng: number } | null = null;
  private customerOrderIndex: number = 0;

  private markers:       Map<string, L.Marker>   = new Map();
  private travelledLines: Map<string, L.Polyline> = new Map();
  private intervalId:    any;
  private simIntervals:  Map<string, any> = new Map();
  private mapInitialized = false;

  // ── Pins ──────────────────────────────────────────────────────
  private warehouseIcon = L.divIcon({
    html: `<svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
             <path d="M16 0 C7.163 0 0 7.163 0 16 C0 28 16 42 16 42 C16 42 32 28 32 16 C32 7.163 24.837 0 16 0Z"
                   fill="#22c55e" stroke="#fff" stroke-width="2"/>
             <circle cx="16" cy="16" r="7" fill="white" opacity="0.9"/>
           </svg>`,
    className:'', iconSize:[32,42], iconAnchor:[16,42], popupAnchor:[0,-44], tooltipAnchor:[0,-44],
  });

  private customerIcon = L.divIcon({
    html: `<svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
             <path d="M16 0 C7.163 0 0 7.163 0 16 C0 28 16 42 16 42 C16 42 32 28 32 16 C32 7.163 24.837 0 16 0Z"
                   fill="#ef4444" stroke="#fff" stroke-width="2"/>
             <circle cx="16" cy="16" r="7" fill="white" opacity="0.9"/>
           </svg>`,
    className:'', iconSize:[32,42], iconAnchor:[16,42], popupAnchor:[0,-44], tooltipAnchor:[0,-44],
  });

  private checkpointIcon = L.icon({
    iconUrl:'https://cdn-icons-png.flaticon.com/512/684/684809.png',
    iconSize:[24,24], iconAnchor:[12,24], popupAnchor:[0,-24], tooltipAnchor:[0,-24],
  });

  // ── KEY: effect() watches assignments signal ──────────────────
  // Whenever a new assignment is added/deleted in Master,
  // this runs automatically and refreshes the map
  constructor() {
    effect(() => {
      const liveOrders = this.masterData.getLiveOrders();
      this.orders.set(liveOrders);

      // If map is already initialized, refresh markers for new orders
      if (this.mapInitialized && this.map) {
        this.refreshMapOrders(liveOrders);
      }
    });
  }

  // ── Refresh map when new assignment added from Master ─────────
  refreshMapOrders(liveOrders: LiveTrackingOrder[]) {
    const existingIds = new Set(this.markers.keys());

    liveOrders.forEach(order => {
      // Only add markers for NEW orders not already on map
      if (!existingIds.has(order.orderId)) {
        this.addOrderToMap(order);
      }
    });

    // Remove markers for deleted assignments
    existingIds.forEach(id => {
      if (!liveOrders.find(o => o.orderId === id)) {
        const marker = this.markers.get(id);
        if (marker) { marker.remove(); this.markers.delete(id); }
        const line = this.travelledLines.get(id);
        if (line)   { line.remove();   this.travelledLines.delete(id); }
        const sim = this.simIntervals.get(id);
        if (sim)    { clearInterval(sim); this.simIntervals.delete(id); }
      }
    });
  }

  createVehicleIcon(bearing: number = 0): L.DivIcon {
    return L.divIcon({
      html: `<div style="width:44px;height:44px;transform:rotate(${bearing % 360}deg);
                   transition:transform 0.25s ease;display:flex;align-items:center;justify-content:center;">
               <img src="truckTop.png" style="width:44px;height:44px;object-fit:contain;" />
             </div>`,
      className:'', iconSize:[44,44], iconAnchor:[22,22], popupAnchor:[0,-24], tooltipAnchor:[0,-24],
    });
  }

  getBearing(start: L.LatLng, end: L.LatLng): number {
    const lat1 = start.lat * Math.PI/180, lat2 = end.lat * Math.PI/180;
    const dLng = (end.lng - start.lng) * Math.PI/180;
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return (Math.atan2(y, x) * 180/Math.PI + 360) % 360;
  }

  toggleFullscreen() {
    this.isFullscreen.set(!this.isFullscreen());
    setTimeout(() => this.map?.invalidateSize(), 350);
  }

  toggleSidebar() {
    this.sidebarVisible.set(!this.sidebarVisible());
    setTimeout(() => this.map?.invalidateSize(), 370);
  }

  // ── Deviation ─────────────────────────────────────────────────
  getActiveAlerts(): { orderId: string; message: string }[] {
    const alerts: { orderId: string; message: string }[] = [];
    this.deviationAlerts().forEach((msg, orderId) => {
      if (msg) alerts.push({ orderId, message: msg });
    });
    return alerts;
  }

  dismissAlert(orderId: string) {
    const current = new Map(this.deviationAlerts());
    current.set(orderId, null);
    this.deviationAlerts.set(current);
  }

  checkDeviation(order: LiveTrackingOrder) {
    if (!order.strictRoute) return;
    const deviated      = this.masterData.isDeviated(order.currentPosition, order.waypoints);
    const current       = new Map(this.deviationAlerts());
    const travelledLine = this.travelledLines.get(order.orderId);
    if (deviated) {
      current.set(order.orderId,
        `🚨 WRONG ROUTE! ${order.vehicleNumber} (${order.orderId}) deviated from assigned route!`);
      if (travelledLine) travelledLine.setStyle({ color:'#ef4444', weight:4, opacity:0.9 });
    } else {
      current.set(order.orderId, null);
      if (travelledLine) travelledLine.setStyle({ color:'#22c55e', weight:4, opacity:0.9 });
    }
    this.deviationAlerts.set(current);
  }

  // ── Customer view ─────────────────────────────────────────────
  switchToCustomerView(order: LiveTrackingOrder) {
    this.customerViewOrder.set(order);
    this.customerOrderIndex = this.orders().indexOf(order);
    this.customerStatusSteps.set(this.buildStatusSteps(order.status));
    this.currentView.set('customer');
    setTimeout(() => this.initCustomerMap(), 200);
  }

  switchToAdminView() {
    if (this.customerIntervalId) clearInterval(this.customerIntervalId);
    if (this.customerMap) { this.customerMap.remove(); this.customerMap = undefined!; }
    this.currentView.set('admin');
    setTimeout(() => this.map?.invalidateSize(), 200);
  }

  buildStatusSteps(status: string) {
    const steps = [
      { key: 'ordered',   label: 'Order Placed', icon: 'bi-bag-check',   time: '10:00 AM' },
      { key: 'packed',    label: 'Packed',        icon: 'bi-box-seam',    time: '11:30 AM' },
      { key: 'shipped',   label: 'On the Way',    icon: 'bi-truck',       time: '01:00 PM' },
      { key: 'delivered', label: 'Delivered',     icon: 'bi-house-check', time: '03:30 PM' },
    ];
    const idx = ['ordered','packed','shipped','delivered'].indexOf(status);
    return steps.map((s, i) => ({ ...s, completed: i <= idx, active: i === idx }));
  }

  initCustomerMap() {
    const order     = this.customerViewOrder()!;
    const waypoints = order.waypoints;
    const wh        = waypoints[0];
    const custLoc   = waypoints[waypoints.length - 1];

    this.customerMap = L.map('customer-view-map', { center:[11.1271, 78.6569], zoom:8 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:'© OpenStreetMap contributors', maxZoom:19
    }).addTo(this.customerMap);

    L.marker([wh.lat,wh.lng],{icon:this.warehouseIcon}).addTo(this.customerMap)
      .bindTooltip('📍 ShopNest Warehouse — Start',{permanent:false,direction:'top',className:'custom-tooltip warehouse-tooltip'})
      .bindPopup(`<div class="map-popup"><div class="popup-header warehouse"><i class="bi bi-shop-window"></i><strong>ShopNest Warehouse</strong></div><div class="popup-body"><p><i class="bi bi-geo-alt"></i> Koyambedu, Chennai</p></div></div>`,{maxWidth:240});

    L.marker([custLoc.lat,custLoc.lng],{icon:this.customerIcon}).addTo(this.customerMap)
      .bindTooltip(`📍 ${order.customerAddress} — Destination`,{permanent:false,direction:'top',className:'custom-tooltip customer-tooltip'})
      .bindPopup(`<div class="map-popup"><div class="popup-header customer"><i class="bi bi-house-fill"></i><strong>Delivery Address</strong></div><div class="popup-body"><p><i class="bi bi-person"></i> ${order.customerName}</p><p><i class="bi bi-geo-alt"></i> ${order.customerAddress}</p><p><i class="bi bi-clock"></i> ETA: ${order.estimatedTime}</p></div></div>`,{maxWidth:240});

    if (waypoints.length > 1) {
      const latLngs = waypoints.map(w => [w.lat,w.lng] as [number,number]);
      L.polyline(latLngs,{color: order.routeColor, weight:3,opacity:0.5,dashArray:'8,6'}).addTo(this.customerMap);
    }

    this.customerTravelledLine = L.polyline(
      [[order.currentPosition.lat,order.currentPosition.lng],
       [order.currentPosition.lat,order.currentPosition.lng]],
      {color:'#22c55e',weight:4,opacity:0.9}
    ).addTo(this.customerMap);

    if (waypoints.length > 2) {
      L.marker([waypoints[1].lat,waypoints[1].lng],{icon:this.checkpointIcon}).addTo(this.customerMap)
        .bindTooltip('📍 Checkpoint 1',{permanent:false,direction:'top',className:'custom-tooltip checkpoint-tooltip'});
    }
    if (waypoints.length > 3) {
      L.marker([waypoints[2].lat,waypoints[2].lng],{icon:this.checkpointIcon}).addTo(this.customerMap)
        .bindTooltip('📍 Checkpoint 2',{permanent:false,direction:'top',className:'custom-tooltip checkpoint-tooltip'});
    }

    this.customerPrevPosition = { ...order.currentPosition };
    const initBearing = this.getBearing(L.latLng(wh.lat,wh.lng), L.latLng(custLoc.lat,custLoc.lng));

    this.customerVehicleMarker = L.marker(
      [order.currentPosition.lat,order.currentPosition.lng],
      {icon:this.createVehicleIcon(initBearing)}
    ).addTo(this.customerMap)
      .bindTooltip(`🚚 ${order.vehicleNumber} — ${order.driverName}`,{permanent:false,direction:'top',className:'custom-tooltip vehicle-tooltip'});

    this.customerMap.fitBounds(
      L.latLngBounds([[wh.lat,wh.lng],[custLoc.lat,custLoc.lng]]),
      {padding:[60,60]}
    );

    if (order.status === 'shipped') {
      this.customerIntervalId = setInterval(() => {
        const pos  = order.currentPosition;
        const prev = this.customerPrevPosition;
        if (prev && (prev.lat !== pos.lat || prev.lng !== pos.lng)) {
          const bearing = this.getBearing(L.latLng(prev.lat,prev.lng), L.latLng(pos.lat,pos.lng));
          this.customerVehicleMarker.setLatLng([pos.lat,pos.lng]);
          this.customerVehicleMarker.setIcon(this.createVehicleIcon(bearing));
          const latlngs = this.customerTravelledLine.getLatLngs() as L.LatLng[];
          latlngs.push(L.latLng(pos.lat,pos.lng));
          this.customerTravelledLine.setLatLngs(latlngs);
          const deviated = order.strictRoute && this.masterData.isDeviated(pos, order.waypoints);
          this.customerTravelledLine.setStyle({ color: deviated ? '#ef4444' : '#22c55e', weight:4, opacity:0.9 });
          this.customerPrevPosition = { ...pos };
        }
      }, 100);
    }
  }

  // ── Lifecycle ─────────────────────────────────────────────────
  ngOnInit() {
    setTimeout(() => this.initMap(), 100);
  }

  initMap() {
    this.map = L.map('admin-tracking-map', { center:[11.1271, 78.6569], zoom:7 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:'© OpenStreetMap contributors', maxZoom:19,
    }).addTo(this.map);

    const wh = { lat: 13.0827, lng: 80.2707 };
    L.marker([wh.lat,wh.lng],{icon:this.warehouseIcon}).addTo(this.map)
      .bindTooltip('📍 ShopNest Warehouse — Chennai',{permanent:false,direction:'top',className:'custom-tooltip warehouse-tooltip'})
      .bindPopup(`<div class="map-popup"><div class="popup-header warehouse"><i class="bi bi-shop-window"></i><strong>ShopNest Warehouse</strong></div><div class="popup-body"><p><i class="bi bi-geo-alt"></i> Koyambedu, Chennai</p><p><i class="bi bi-boxes"></i> All orders dispatched from here</p></div></div>`,{maxWidth:240});

    // Add all current orders to map
    this.orders().forEach(order => this.addOrderToMap(order));

    // Mark map as initialized so effect() can refresh it
    this.mapInitialized = true;

    this.intervalId = setInterval(() => this.updateMarkers(), 100);
  }

  // ── Add single order to map ───────────────────────────────────
  // Called both on init AND when new assignment added from Master
  addOrderToMap(order: LiveTrackingOrder) {
    const wh        = { lat: 13.0827, lng: 80.2707 };
    const waypoints = order.waypoints;
    const destWp    = waypoints[waypoints.length - 1];

    // Planned route — colored dashed line
    if (waypoints.length > 1) {
      const latLngs = waypoints.map(w => [w.lat,w.lng] as [number,number]);
      L.polyline(latLngs,{color: order.routeColor, weight:3,opacity:0.5,dashArray:'8,6'}).addTo(this.map);
    }

    // Travel line
    const travelledLine = L.polyline(
      [[order.currentPosition.lat,order.currentPosition.lng],
       [order.currentPosition.lat,order.currentPosition.lng]],
      {color:'#22c55e',weight:4,opacity:0.9}
    ).addTo(this.map);
    this.travelledLines.set(order.orderId, travelledLine);

    // Checkpoints
    if (waypoints.length > 2) {
      L.marker([waypoints[1].lat,waypoints[1].lng],{icon:this.checkpointIcon}).addTo(this.map)
        .bindTooltip(`📍 ${order.orderId} — Checkpoint 1`,{permanent:false,direction:'top',className:'custom-tooltip checkpoint-tooltip'})
        .bindPopup(`<div class="map-popup"><div class="popup-header checkpoint"><i class="bi bi-pin-map-fill"></i><strong>Checkpoint 1</strong></div><div class="popup-body"><p><i class="bi bi-truck"></i> ${order.vehicleNumber}</p></div></div>`,{maxWidth:220});
    }
    if (waypoints.length > 3) {
      L.marker([waypoints[2].lat,waypoints[2].lng],{icon:this.checkpointIcon}).addTo(this.map)
        .bindTooltip(`📍 ${order.orderId} — Checkpoint 2`,{permanent:false,direction:'top',className:'custom-tooltip checkpoint-tooltip'})
        .bindPopup(`<div class="map-popup"><div class="popup-header checkpoint"><i class="bi bi-pin-map-fill"></i><strong>Checkpoint 2</strong></div><div class="popup-body"><p><i class="bi bi-geo-alt"></i> Approaching ${order.customerAddress}</p></div></div>`,{maxWidth:220});
    }

    // Destination pin (RED)
    L.marker([destWp.lat,destWp.lng],{icon:this.customerIcon}).addTo(this.map)
      .bindTooltip(`📍 ${order.customerName} — ${order.customerAddress}`,{permanent:false,direction:'top',className:'custom-tooltip customer-tooltip'})
      .bindPopup(`<div class="map-popup"><div class="popup-header customer"><i class="bi bi-house-fill"></i><strong>${order.customerName}</strong></div><div class="popup-body"><p><i class="bi bi-geo-alt"></i> ${order.customerAddress}</p><p><i class="bi bi-clock"></i> ETA: ${order.estimatedTime}</p><p><i class="bi bi-shield-${order.strictRoute ? 'check-fill':'slash'}" style="color:${order.strictRoute ? '#22c55e':'#94a3b8'}"></i> Strict Route: <strong>${order.strictRoute ? 'ON ⚠️':'OFF'}</strong></p></div></div>`,{maxWidth:240});

    // Vehicle marker
    const initBearing = this.getBearing(L.latLng(wh.lat,wh.lng), L.latLng(destWp.lat,destWp.lng));
    const marker = L.marker([order.currentPosition.lat,order.currentPosition.lng],{icon:this.createVehicleIcon(initBearing)})
      .addTo(this.map)
      .bindTooltip(`🚚 ${order.vehicleNumber} | ${order.driverName}${order.strictRoute ? ' | 🔒 Strict Route':''}`,{permanent:false,direction:'top',className:'custom-tooltip vehicle-tooltip'})
      .bindPopup(`<div class="map-popup"><div class="popup-header vehicle"><i class="bi bi-truck-front-fill"></i><strong>${order.vehicleNumber}</strong></div><div class="popup-body"><p><i class="bi bi-bag"></i> ${order.orderId}</p><p><i class="bi bi-person"></i> ${order.customerName}</p><p><i class="bi bi-person-badge"></i> ${order.driverName}</p><p><i class="bi bi-clock"></i> ETA: ${order.estimatedTime}</p><p><i class="bi bi-circle-fill" style="color:${this.getStatusColor(order.status)}"></i> ${order.status.toUpperCase()}</p></div></div>`,{maxWidth:240})
      .on('click', () => this.selectOrder(order));
    this.markers.set(order.orderId, marker);

    // strictRoute ON  → straight line → deviates → 🚨 alert
    // strictRoute OFF → follows waypoints → stays on road → no alert
    if (order.strictRoute) {
      this.simulateStraightMovement(order);
    } else {
      this.simulateWaypointMovement(order);
    }
  }

  // strictRoute ON — straight line, cuts across, causes deviation
  simulateStraightMovement(order: LiveTrackingOrder) {
    const start = order.waypoints[0];
    const end   = order.waypoints[order.waypoints.length - 1];
    const steps = 300;
    let step    = 0;

    const interval = setInterval(() => {
      if (step >= steps) { clearInterval(interval); return; }
      step++;
      const t = this.easeInOut(step / steps);
      order.currentPosition = {
        lat: start.lat + (end.lat - start.lat) * t,
        lng: start.lng + (end.lng - start.lng) * t,
      };
    }, 100);

    this.simIntervals.set(order.orderId + '_straight', interval);
  }

  // strictRoute OFF — follows waypoints exactly, stays on road
  simulateWaypointMovement(order: LiveTrackingOrder) {
    const waypoints = order.waypoints;
    if (waypoints.length < 2) return;
    const stepsPerSegment = 80;
    let segIndex = 0;

    const moveSegment = () => {
      if (segIndex >= waypoints.length - 1) return;
      const segStart = waypoints[segIndex];
      const segEnd   = waypoints[segIndex + 1];
      let step = 0;

      const interval = setInterval(() => {
        if (step >= stepsPerSegment) {
          clearInterval(interval);
          segIndex++;
          setTimeout(() => moveSegment(), 30);
          return;
        }
        step++;
        const t = this.easeInOut(step / stepsPerSegment);
        order.currentPosition = {
          lat: segStart.lat + (segEnd.lat - segStart.lat) * t,
          lng: segStart.lng + (segEnd.lng - segStart.lng) * t,
        };
      }, 120);

      this.simIntervals.set(order.orderId, interval);
    };

    moveSegment();
  }

  private easeInOut(t: number): number {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  updateMarkers() {
    this.orders().forEach(order => {
      const marker = this.markers.get(order.orderId);
      if (!marker || order.status !== 'shipped') return;

      const pos  = order.currentPosition;
      const prev = this.prevPositions.get(order.orderId);

      if (prev && (prev.lat !== pos.lat || prev.lng !== pos.lng)) {
        const bearing = this.getBearing(L.latLng(prev.lat,prev.lng), L.latLng(pos.lat,pos.lng));
        marker.setLatLng([pos.lat,pos.lng]);
        marker.setIcon(this.createVehicleIcon(bearing));

        const travelledLine = this.travelledLines.get(order.orderId);
        if (travelledLine) {
          const latlngs = travelledLine.getLatLngs() as L.LatLng[];
          latlngs.push(L.latLng(pos.lat,pos.lng));
          travelledLine.setLatLngs(latlngs);
        }

        this.checkDeviation(order);
      }

      this.prevPositions.set(order.orderId, { ...pos });
    });
  }

  selectOrder(order: LiveTrackingOrder) {
    this.selectedOrder.set(order);
    const marker = this.markers.get(order.orderId);
    if (marker) {
      this.map.flyTo([order.currentPosition.lat,order.currentPosition.lng], 12, {duration:1});
      marker.openPopup();
    }
  }

  filteredOrders() {
    const s = this.filterStatus();
    return s === 'all' ? this.orders() : this.orders().filter(o => o.status === s);
  }

  setFilter(s: string) { this.filterStatus.set(s); }

  getStatusColor(s: string): string {
    return ({ordered:'#94a3b8',packed:'#3b82f6',shipped:'#f59e0b',delivered:'#22c55e'} as any)[s]||'#94a3b8';
  }

  getStatusBg(s: string): string {
    return ({ordered:'#f8fafc',packed:'#eff6ff',shipped:'#fffbeb',delivered:'#f0fdf4'} as any)[s]||'#f8fafc';
  }

  ngOnDestroy() {
    if (this.intervalId)         clearInterval(this.intervalId);
    if (this.customerIntervalId) clearInterval(this.customerIntervalId);
    this.simIntervals.forEach(i => clearInterval(i));
    if (this.map)         this.map.remove();
    if (this.customerMap) this.customerMap.remove();
  }
}