import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { MasterAssignment, MasterDataService, MasterRoute, MasterVehicle } from '../../../core/services/master-data.service';

@Component({
  selector: 'app-master',
  imports: [CommonModule, FormsModule],
  templateUrl: './master.html',
  styleUrl: './master.scss',
})
export class Master implements OnInit, OnDestroy {

  private masterData = inject(MasterDataService);

  activeTab    = signal<'routes' | 'vehicles' | 'assignments'>('routes');
  showModal    = signal<false | 'route' | 'vehicle' | 'assignment' | 'route-map'>(false);
  editingId    = signal<string | null>(null);
  mapPreviewRoute = signal<MasterRoute | null>(null);

  // ── Expose data ──────────────────────────────────────────────
  get routes()      { return this.masterData.routes(); }
  get vehicles()    { return this.masterData.vehicles(); }
  get assignments() { return this.masterData.assignments(); }

  // ── Route form ───────────────────────────────────────────────
  routeForm = {
    name: '', origin: '', destination: '', color: '#3b82f6',
    waypoints: [{ lat: 13.0827, lng: 80.2707, label: 'Start' }] as { lat: number; lng: number; label: string }[]
  };

  // ── Vehicle form ─────────────────────────────────────────────
  vehicleForm = {
    vehicleNumber: '', driverName: '', driverPhone: '',
    type: 'truck' as 'truck' | 'bike' | 'van' | 'car',
    status: 'available' as 'available' | 'assigned' | 'maintenance'
  };

  // ── Assignment form ──────────────────────────────────────────
  assignmentForm = {
    routeId: '', vehicleId: '', customerName: '',
    customerAddress: '', estimatedTime: '',
    status: 'active' as 'active' | 'completed' | 'cancelled',
    strictRoute: true
  };

  // ── Waypoint entry ───────────────────────────────────────────
  newWaypoint = { lat: 0, lng: 0, label: '' };

  // ── Map for route preview ────────────────────────────────────
  private previewMap!: L.Map;

  // ── Helpers ──────────────────────────────────────────────────
  getRouteName(id: string)   { return this.masterData.getRouteById(id)?.name   || '—'; }
  getVehicleNum(id: string)  { return this.masterData.getVehicleById(id)?.vehicleNumber || '—'; }
  getDriverName(id: string)  { return this.masterData.getVehicleById(id)?.driverName || '—'; }
  getStatusColor(s: string)  { return this.masterData.getStatusColor(s); }
  getVehicleIcon(t: string)  { return this.masterData.getVehicleTypeIcon(t); }
  availableVehicles()        { return this.masterData.getAvailableVehicles(); }
  allVehicles()              { return this.masterData.vehicles(); }

  // ── Tab ──────────────────────────────────────────────────────
  setTab(tab: 'routes' | 'vehicles' | 'assignments') {
    this.activeTab.set(tab);
    this.closeModal();
  }

  // ── Route Modal ──────────────────────────────────────────────
  openAddRoute() {
    this.editingId.set(null);
    this.routeForm = { name: '', origin: '', destination: '', color: '#3b82f6',
      waypoints: [{ lat: 13.0827, lng: 80.2707, label: 'Start' }] };
    this.showModal.set('route');
  }

  openEditRoute(r: MasterRoute) {
    this.editingId.set(r.id);
    this.routeForm = { name: r.name, origin: r.origin, destination: r.destination, color: r.color || '#3b82f6',
      waypoints: r.waypoints.map(w => ({ ...w, label: w.label || '' })) };
    this.showModal.set('route');
  }

  saveRoute() {
    if (!this.routeForm.name || this.routeForm.waypoints.length < 2) return;
    if (this.editingId()) {
      this.masterData.updateRoute(this.editingId()!, { ...this.routeForm });
    } else {
      this.masterData.addRoute({ ...this.routeForm });
    }
    this.closeModal();
  }

  deleteRoute(id: string) {
    if (confirm('Delete this route?')) this.masterData.deleteRoute(id);
  }

  addWaypoint() {
    if (!this.newWaypoint.lat || !this.newWaypoint.lng) return;
    this.routeForm.waypoints.push({ ...this.newWaypoint });
    this.newWaypoint = { lat: 0, lng: 0, label: '' };
  }

  removeWaypoint(i: number) {
    this.routeForm.waypoints.splice(i, 1);
  }

  // ── Route Map Preview ─────────────────────────────────────────
  openRouteMap(r: MasterRoute) {
    this.mapPreviewRoute.set(r);
    this.showModal.set('route-map');
    setTimeout(() => this.initPreviewMap(r), 200);
  }

  initPreviewMap(r: MasterRoute) {
    this.safeDestroyMap();
    const center = r.waypoints[0];
    this.previewMap = L.map('route-preview-map', { center: [center.lat, center.lng], zoom: 8 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors', maxZoom: 19
    }).addTo(this.previewMap);

    // Draw route line
    const latLngs = r.waypoints.map(w => [w.lat, w.lng] as [number, number]);
    L.polyline(latLngs, { color: r.color || '#3b82f6', weight: 4, opacity: 0.8 }).addTo(this.previewMap);

    // Start pin (green)
    const greenPin = L.divIcon({
      html: `<svg width="28" height="38" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
               <path d="M16 0 C7.163 0 0 7.163 0 16 C0 28 16 42 16 42 C16 42 32 28 32 16 C32 7.163 24.837 0 16 0Z" fill="#22c55e" stroke="#fff" stroke-width="2"/>
               <circle cx="16" cy="16" r="7" fill="white"/>
             </svg>`,
      className: '', iconSize: [28, 38], iconAnchor: [14, 38]
    });

    // End pin (red)
    const redPin = L.divIcon({
      html: `<svg width="28" height="38" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
               <path d="M16 0 C7.163 0 0 7.163 0 16 C0 28 16 42 16 42 C16 42 32 28 32 16 C32 7.163 24.837 0 16 0Z" fill="#ef4444" stroke="#fff" stroke-width="2"/>
               <circle cx="16" cy="16" r="7" fill="white"/>
             </svg>`,
      className: '', iconSize: [28, 38], iconAnchor: [14, 38]
    });

    r.waypoints.forEach((w, i) => {
      const icon = i === 0 ? greenPin : i === r.waypoints.length - 1 ? redPin : undefined;
      const marker = icon
        ? L.marker([w.lat, w.lng], { icon })
        : L.circleMarker([w.lat, w.lng], { radius: 6, color: r.color || '#3b82f6', fillColor: '#fff', fillOpacity: 1, weight: 2 });
      marker.addTo(this.previewMap)
        .bindTooltip(w.label || `Waypoint ${i + 1}`, { permanent: false, direction: 'top' });
    });

    this.previewMap.fitBounds(L.latLngBounds(latLngs), { padding: [30, 30] });
  }

  // ── Vehicle Modal ────────────────────────────────────────────
  openAddVehicle() {
    this.editingId.set(null);
    this.vehicleForm = { vehicleNumber: '', driverName: '', driverPhone: '', type: 'truck', status: 'available' };
    this.showModal.set('vehicle');
  }

  openEditVehicle(v: MasterVehicle) {
    this.editingId.set(v.id);
    this.vehicleForm = { vehicleNumber: v.vehicleNumber, driverName: v.driverName, driverPhone: v.driverPhone, type: v.type, status: v.status };
    this.showModal.set('vehicle');
  }

  saveVehicle() {
    if (!this.vehicleForm.vehicleNumber || !this.vehicleForm.driverName) return;
    if (this.editingId()) {
      this.masterData.updateVehicle(this.editingId()!, { ...this.vehicleForm });
    } else {
      this.masterData.addVehicle({ ...this.vehicleForm });
    }
    this.closeModal();
  }

  deleteVehicle(id: string) {
    if (confirm('Delete this vehicle?')) this.masterData.deleteVehicle(id);
  }

  // ── Assignment Modal ─────────────────────────────────────────
  openAddAssignment() {
    this.editingId.set(null);
    this.assignmentForm = { routeId: '', vehicleId: '', customerName: '', customerAddress: '', estimatedTime: '', status: 'active', strictRoute: true };
    this.showModal.set('assignment');
  }

  openEditAssignment(a: MasterAssignment) {
    this.editingId.set(a.id);
    this.assignmentForm = { routeId: a.routeId, vehicleId: a.vehicleId, customerName: a.customerName, customerAddress: a.customerAddress, estimatedTime: a.estimatedTime, status: a.status, strictRoute: a.strictRoute };
    this.showModal.set('assignment');
  }

  saveAssignment() {
    if (!this.assignmentForm.routeId || !this.assignmentForm.vehicleId || !this.assignmentForm.customerName) return;
    if (this.editingId()) {
      this.masterData.updateAssignment(this.editingId()!, { ...this.assignmentForm });
    } else {
      this.masterData.addAssignment({ ...this.assignmentForm });
    }
    this.closeModal();
  }

  deleteAssignment(id: string) {
    if (confirm('Delete this assignment?')) this.masterData.deleteAssignment(id);
  }

  // ── Close ────────────────────────────────────────────────────
  closeModal() {
    this.safeDestroyMap();
    this.showModal.set(false);
    this.editingId.set(null);
    this.mapPreviewRoute.set(null);
  }

  private safeDestroyMap() {
    try {
      if (this.previewMap) {
        this.previewMap.off();
        this.previewMap.remove();
      }
    } catch (e) {
      // ignore leaflet errors during destroy
    } finally {
      this.previewMap = undefined!;
      try {
        const container = document.getElementById('route-preview-map');
        if (container) {
          (container as any)._leaflet_id = null;
          container.innerHTML = '';
        }
      } catch (e) {}
    }
  }

  ngOnInit() {}

  ngOnDestroy() {
    this.safeDestroyMap();
  }
}