import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { TrackingOrder, TrackingService } from '../../../core/services/tracking.service';

const iconRetinaUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';
const iconUrl       = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const shadowUrl     = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';
const DefaultIcon   = L.icon({ iconRetinaUrl, iconUrl, shadowUrl, iconSize:[25,41], iconAnchor:[12,41], popupAnchor:[1,-34], shadowSize:[41,41] });
L.Marker.prototype.options.icon = DefaultIcon;

@Component({
  selector: 'app-order-tracking',
  imports: [CommonModule, RouterLink],
  templateUrl: './order-tracking.html',
  styleUrl: './order-tracking.scss',
})
export class OrderTracking implements OnInit, OnDestroy {
  private trackingService = inject(TrackingService);
  private route           = inject(ActivatedRoute);

  order       = signal<TrackingOrder | null>(null);
  statusSteps = signal<any[]>([]);

  // deviation alert signal for this order (no change)
  deviationAlert = signal<string | null>(null);

  private map!: L.Map;
  private vehicleMarker!: L.Marker;
  // NEW: travelled path polyline — GREEN on route, RED on deviation
  private travelledLine!: L.Polyline;
  private intervalId: any;
  private prevPosition: { lat: number; lng: number } | null = null;
  private orderIndex: number = 0;

  // CHANGED: Warehouse → GREEN location pin SVG
  private warehouseIcon = L.divIcon({
    html: `<div style="display:flex;flex-direction:column;align-items:center;">
             <svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
               <!-- GREEN pin for start/warehouse -->
               <path d="M16 0 C7.163 0 0 7.163 0 16 C0 28 16 42 16 42 C16 42 32 28 32 16 C32 7.163 24.837 0 16 0Z"
                     fill="#22c55e" stroke="#fff" stroke-width="2"/>
               <circle cx="16" cy="16" r="7" fill="white" opacity="0.9"/>
             </svg>
           </div>`,
    className: '',
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -44],
    tooltipAnchor: [0, -44],
  });

  // CHANGED: Customer → RED location pin SVG
  private customerIcon = L.divIcon({
    html: `<div style="display:flex;flex-direction:column;align-items:center;">
             <svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
               <!-- RED pin for end/customer -->
               <path d="M16 0 C7.163 0 0 7.163 0 16 C0 28 16 42 16 42 C16 42 32 28 32 16 C32 7.163 24.837 0 16 0Z"
                     fill="#ef4444" stroke="#fff" stroke-width="2"/>
               <circle cx="16" cy="16" r="7" fill="white" opacity="0.9"/>
             </svg>
           </div>`,
    className: '',
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -44],
    tooltipAnchor: [0, -44],
  });

  private checkpointIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684809.png',
    iconSize:[24,24], iconAnchor:[12,24], popupAnchor:[0,-24], tooltipAnchor:[0,-24],
  });

  // Vehicle icon (no change)
  private createVehicleIcon(bearing: number = 0): L.DivIcon {
    const rotation = bearing % 360;
    return L.divIcon({
      html: `<div style="width:44px;height:44px;
                   transform:rotate(${rotation}deg);
                   transition:transform 0.25s ease;
                   display:flex;align-items:center;justify-content:center;">
               <img src="truckTop.png" style="width:44px;height:44px;object-fit:contain;" />
             </div>`,
      className: '',
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -24],
      tooltipAnchor: [0, -24],
    });
  }

  private getBearing(start: L.LatLng, end: L.LatLng): number {
    const lat1 = start.lat * Math.PI/180, lat2 = end.lat * Math.PI/180;
    const dLng = (end.lng - start.lng) * Math.PI/180;
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return (Math.atan2(y, x) * 180/Math.PI + 360) % 360;
  }

  // CHANGED: checkDeviation now also updates travelled line color
  private checkDeviation() {
    const order = this.order();
    if (!order) return;

    const waypoints = this.trackingService.getRouteWaypoints(this.orderIndex);
    const deviated  = this.trackingService.isDeviated(order.currentPosition, waypoints);

    if (deviated) {
      this.deviationAlert.set(
        `🚨 ${order.vehicleNumber} (${order.orderId}) has deviated from the route!`
      );
      // NEW: Turn travelled line RED on deviation
      if (this.travelledLine) {
        this.travelledLine.setStyle({ color: '#ef4444', weight: 4, opacity: 0.9 });
      }
    } else {
      this.deviationAlert.set(null);
      // NEW: Turn travelled line back to GREEN when on route
      if (this.travelledLine) {
        this.travelledLine.setStyle({ color: '#22c55e', weight: 4, opacity: 0.9 });
      }
    }
  }

  dismissAlert() {
    this.deviationAlert.set(null);
  }

  ngOnInit() {
    const orderId = this.route.snapshot.paramMap.get('orderId') ?? 'ORD-001';
    const found   = this.trackingService.getOrderById(orderId);
    this.order.set(found ?? this.trackingService.getAllOrders()[0]);
    this.statusSteps.set(this.trackingService.getStatusSteps(this.order()!.status));
    this.orderIndex = this.trackingService.trackingOrders.indexOf(this.order()!);
    setTimeout(() => this.initMap(), 100);
  }

  initMap() {
    const order   = this.order()!;
    const wh      = this.trackingService.warehouseLocation;
    const custLoc = this.trackingService.customerLocations[this.orderIndex]
                    ?? this.trackingService.customerLocations[0];

    // CHANGED: Map center → Tamil Nadu
    this.map = L.map('tracking-map', { center:[11.1271, 78.6569], zoom:8 });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:'© OpenStreetMap contributors', maxZoom:19
    }).addTo(this.map);

    // CHANGED: Warehouse marker → GREEN pin
    L.marker([wh.lat, wh.lng], { icon: this.warehouseIcon }).addTo(this.map)
      .bindTooltip('📍 ShopNest Warehouse — Start', {
        permanent:false, direction:'top', className:'custom-tooltip warehouse-tooltip'
      })
      .bindPopup(`
        <div class="map-popup">
          <div class="popup-header warehouse">
            <i class="bi bi-shop-window"></i>
            <strong>ShopNest Warehouse</strong>
          </div>
          <div class="popup-body">
            <p><i class="bi bi-geo-alt"></i> Koyambedu, Chennai</p>
            <p><i class="bi bi-clock"></i> Dispatched at 11:30 AM</p>
          </div>
        </div>`, { maxWidth:240 });

    // CHANGED: Customer marker → RED pin
    L.marker([custLoc.lat, custLoc.lng], { icon: this.customerIcon }).addTo(this.map)
      .bindTooltip(`📍 ${order.customerAddress} — Destination`, {
        permanent:false, direction:'top', className:'custom-tooltip customer-tooltip'
      })
      .bindPopup(`
        <div class="map-popup">
          <div class="popup-header customer">
            <i class="bi bi-house-fill"></i>
            <strong>Delivery Address</strong>
          </div>
          <div class="popup-body">
            <p><i class="bi bi-person"></i> ${order.customerName}</p>
            <p><i class="bi bi-geo-alt"></i> ${order.customerAddress}</p>
            <p><i class="bi bi-clock"></i> ETA: ${order.estimatedTime}</p>
          </div>
        </div>`, { maxWidth:240 });

    const waypoints = this.trackingService.getRouteWaypoints(this.orderIndex);

    // CHANGED: Full planned route → GRAY dashed line
    if (waypoints.length > 1) {
      const latLngs = waypoints.map(w => [w.lat, w.lng] as [number, number]);
      L.polyline(latLngs, {
        color: '#94a3b8', weight: 3, opacity: 0.5, dashArray: '8,6'
      }).addTo(this.map);
    }

    // NEW: Travelled path → starts GREEN, turns RED on deviation
    this.travelledLine = L.polyline(
      [[order.currentPosition.lat, order.currentPosition.lng],
       [order.currentPosition.lat, order.currentPosition.lng]],
      { color: '#22c55e', weight: 4, opacity: 0.9 }
    ).addTo(this.map);

    // Checkpoints (no change in logic)
    if (waypoints.length > 2) {
      const cp1 = waypoints[1];
      L.marker([cp1.lat, cp1.lng], { icon: this.checkpointIcon }).addTo(this.map)
        .bindTooltip('📍 Checkpoint 1', {
          permanent:false, direction:'top', className:'custom-tooltip checkpoint-tooltip'
        })
        .bindPopup(`
          <div class="map-popup">
            <div class="popup-header checkpoint">
              <i class="bi bi-pin-map-fill"></i><strong>Checkpoint 1</strong>
            </div>
            <div class="popup-body">
              <p><i class="bi bi-geo-alt"></i> En route from Chennai</p>
            </div>
          </div>`, { maxWidth:220 });
    }

    if (waypoints.length > 3) {
      const cp2 = waypoints[2];
      L.marker([cp2.lat, cp2.lng], { icon: this.checkpointIcon }).addTo(this.map)
        .bindTooltip('📍 Checkpoint 2', {
          permanent:false, direction:'top', className:'custom-tooltip checkpoint-tooltip'
        })
        .bindPopup(`
          <div class="map-popup">
            <div class="popup-header checkpoint">
              <i class="bi bi-pin-map-fill"></i><strong>Checkpoint 2</strong>
            </div>
            <div class="popup-body">
              <p><i class="bi bi-geo-alt"></i> Approaching destination</p>
              <p><i class="bi bi-clock"></i> Almost there!</p>
            </div>
          </div>`, { maxWidth:220 });
    }

    this.prevPosition = { ...order.currentPosition };
    const initBearing = this.getBearing(
      L.latLng(wh.lat, wh.lng),
      L.latLng(custLoc.lat, custLoc.lng)
    );

    this.vehicleMarker = L.marker(
      [order.currentPosition.lat, order.currentPosition.lng],
      { icon: this.createVehicleIcon(initBearing) }
    ).addTo(this.map)
      .bindTooltip(`🚗 ${order.vehicleNumber} — ${order.driverName}`, {
        permanent:false, direction:'top', className:'custom-tooltip vehicle-tooltip'
      })
      .bindPopup(`
        <div class="map-popup">
          <div class="popup-header vehicle">
            <i class="bi bi-truck-front-fill"></i>
            <strong>${order.vehicleNumber}</strong>
          </div>
          <div class="popup-body">
            <p><i class="bi bi-person"></i> ${order.driverName}</p>
            <p><i class="bi bi-clock"></i> ETA: ${order.estimatedTime}</p>
            <p><i class="bi bi-speedometer2"></i> ${order.status}</p>
          </div>
        </div>`, { maxWidth:240 });

    this.map.fitBounds(
      L.latLngBounds([[wh.lat, wh.lng], [custLoc.lat, custLoc.lng]]),
      { padding:[60, 60] }
    );

    if (order.status === 'shipped') {
      this.trackingService.simulateMovement(order.orderId, custLoc);
      this.startLiveTracking();
    }
  }

  startLiveTracking() {
    this.intervalId = setInterval(() => {
      const order = this.order()!;
      const pos   = order.currentPosition;

      if (this.prevPosition) {
        const prev = this.prevPosition;
        if (prev.lat !== pos.lat || prev.lng !== pos.lng) {
          const bearing = this.getBearing(
            L.latLng(prev.lat, prev.lng),
            L.latLng(pos.lat, pos.lng)
          );
          this.vehicleMarker.setLatLng([pos.lat, pos.lng]);
          this.vehicleMarker.setIcon(this.createVehicleIcon(bearing));

          // NEW: Extend travelled line with new position
          const latlngs = this.travelledLine.getLatLngs() as L.LatLng[];
          latlngs.push(L.latLng(pos.lat, pos.lng));
          this.travelledLine.setLatLngs(latlngs);

          // Check deviation and update line color
          this.checkDeviation();

          this.prevPosition = { ...pos };
        }
      }
    }, 100);
  }

  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
    if (this.map) this.map.remove();
  }
}