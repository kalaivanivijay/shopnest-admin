import { Injectable, signal } from '@angular/core';

// ── Interfaces ────────────────────────────────────────────────

export interface MasterRoute {
  id: string;
  name: string;
  origin: string;
  destination: string;
  waypoints: { lat: number; lng: number; label?: string }[];
  color?: string;
  createdAt: Date;
}

export interface MasterVehicle {
  id: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  type: 'truck' | 'bike' | 'van' | 'car';
  status: 'available' | 'assigned' | 'maintenance';
  createdAt: Date;
}

export interface MasterAssignment {
  id: string;
  routeId: string;
  vehicleId: string;
  customerName: string;
  customerAddress: string;
  estimatedTime: string;
  status: 'active' | 'completed' | 'cancelled';
  strictRoute: boolean;
  createdAt: Date;
}

// Built from assignment — consumed by tracking.ts
export interface LiveTrackingOrder {
  assignmentId:    string;
  orderId:         string;
  routeId:         string;
  vehicleId:       string;
  vehicleNumber:   string;
  driverName:      string;
  customerName:    string;
  customerAddress: string;
  estimatedTime:   string;
  status:          'shipped' | 'delivered' | 'packed';
  strictRoute:     boolean;
  currentPosition: { lat: number; lng: number };
  waypoints:       { lat: number; lng: number; label?: string }[];
  routeColor:      string;
}

// ── Service ───────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class MasterDataService {

  // ── Routes ──────────────────────────────────────────────────
  routes = signal<MasterRoute[]>([
    {
      id: 'RT-001',
      name: 'Chennai → Nellore',
      origin: 'Chennai (Koyambedu)',
      destination: 'Nellore',
      color: '#3b82f6',
      waypoints: [
        { lat: 13.0827, lng: 80.2707, label: 'Chennai Warehouse' },
        { lat: 13.3647, lng: 80.2137, label: 'Thiruvallur' },
        { lat: 13.6288, lng: 79.9928, label: 'Sulurpeta' },
        { lat: 13.9299, lng: 79.9908, label: 'Tada' },
        { lat: 14.2096, lng: 79.9956, label: 'Naidupeta' },
        { lat: 14.4426, lng: 79.9865, label: 'Nellore' },

      ],
      createdAt: new Date(),
    },
    {
      id: 'RT-002',
      name: 'Chennai → Pondicherry',
      origin: 'Chennai (Koyambedu)',
      destination: 'Pondicherry',
      color: '#8b5cf6',
      waypoints: [
        { lat: 13.0827, lng: 80.2707, label: 'Chennai Warehouse' },
        { lat: 12.8185, lng: 80.2278, label: 'Sholinganallur' },
        { lat: 12.6269, lng: 80.1927, label: 'Mahabalipuram' },
        { lat: 12.3074, lng: 79.9925, label: 'Tindivanam' },
        { lat: 11.9416, lng: 79.8083, label: 'Pondicherry' },
      ],
      createdAt: new Date(),
    },
    {
      id: 'RT-003',
      name: 'Chennai → Trichy',
      origin: 'Chennai (Koyambedu)',
      destination: 'Trichy',
      color: '#22c55e',
      waypoints: [
        { lat: 13.0827, lng: 80.2707, label: 'Chennai Warehouse' },
        { lat: 12.5204, lng: 79.9194, label: 'Tindivanam' },
        { lat: 11.9416, lng: 79.3193, label: 'Villupuram' },
        { lat: 11.1271, lng: 78.6569, label: 'Attur' },
        { lat: 10.7905, lng: 78.7047, label: 'Trichy' },
      ],
      createdAt: new Date(),
    },
    {
      id: 'RT-004',
      name: 'Chennai → Vellore',
      origin: 'Chennai (Koyambedu)',
      destination: 'Vellore',
      color: '#f59e0b',
      waypoints: [
        { lat: 13.0827, lng: 80.2707, label: 'Chennai Warehouse' },
        { lat: 12.9769, lng: 80.0642, label: 'Sriperumbudur' },
        { lat: 12.9165, lng: 79.1325, label: 'Vellore' },
      ],
      createdAt: new Date(),
    },


    {
  id: 'RT-005',
  name: 'Chengalpattu → Singaperumal Koil',
  origin: 'Chengalpattu',
  destination: 'Singaperumal Koil',
  color: '#10b981',
  waypoints: [
    { lat: 12.693933, lng: 79.975662, label: 'Chengalpattu Start' },
    { lat: 12.7245, lng: 79.9898, label: 'Paranur Toll' },
    { lat: 12.7442, lng: 79.9987, label: 'Mahindra World City' },
    { lat: 12.7608, lng: 80.0060, label: 'Singaperumal Koil End' },
  ],
  createdAt: new Date(),
}






  ]);

  // ── Vehicles ─────────────────────────────────────────────────
  vehicles = signal<MasterVehicle[]>([
    { id: 'VH-001', vehicleNumber: 'TN-01-AB-1234', driverName: 'Mike Johnson',  driverPhone: '9876543210', type: 'truck', status: 'assigned',  createdAt: new Date() },
    { id: 'VH-002', vehicleNumber: 'TN-07-CD-5678', driverName: 'Tom Wilson',    driverPhone: '9876543211', type: 'van',   status: 'assigned',  createdAt: new Date() },
    { id: 'VH-003', vehicleNumber: 'TN-33-EF-9012', driverName: 'Chris Lee',     driverPhone: '9876543212', type: 'truck', status: 'available', createdAt: new Date() },
    { id: 'VH-004', vehicleNumber: 'TN-45-GH-3456', driverName: 'David Park',    driverPhone: '9876543213', type: 'truck', status: 'available', createdAt: new Date() },
    { id: 'VH-005', vehicleNumber: 'TN-58-PQ-7890', driverName: 'Ravi Shankar',  driverPhone: '9876543214', type: 'truck', status: 'assigned',  createdAt: new Date() },
    { id: 'VH-006', vehicleNumber: 'TN-23-RS-4567', driverName: 'Murugan S',     driverPhone: '9876543215', type: 'van',   status: 'assigned',  createdAt: new Date() },

    {
  id: 'VH-007',
  vehicleNumber: 'TN-19-AB-7821',
  driverName: 'Stephon',
  driverPhone: '9876543222',
  type: 'van',
  status: 'assigned',
  createdAt: new Date(),
}



  ]);

  // ── Assignments ──────────────────────────────────────────────
  // strictRoute: true  → deviation fires 🚨 WRONG ROUTE alert
  // strictRoute: false → vehicle moves freely, no alert
  assignments = signal<MasterAssignment[]>([
    { id: 'AS-001', routeId: 'RT-001', vehicleId: 'VH-001', customerName: 'John Smith',  customerAddress: 'Nellore, AP',     estimatedTime: '25 mins', status: 'active', strictRoute: true,  createdAt: new Date() },
    { id: 'AS-002', routeId: 'RT-002', vehicleId: 'VH-002', customerName: 'Sarah Davis', customerAddress: 'Pondicherry, TN', estimatedTime: '40 mins', status: 'active', strictRoute: true,  createdAt: new Date() },
    { id: 'AS-003', routeId: 'RT-003', vehicleId: 'VH-005', customerName: 'Arjun ', customerAddress: 'Trichy, TN',     estimatedTime: '35 mins', status: 'active', strictRoute: false, createdAt: new Date() },
    { id: 'AS-004', routeId: 'RT-004', vehicleId: 'VH-006', customerName: 'Priya Devi',  customerAddress: 'Vellore, TN',    estimatedTime: '20 mins', status: 'active', strictRoute: false, createdAt: new Date() },

{
  id: 'AS-005',
  routeId: 'RT-005',
  vehicleId: 'VH-007',
  customerName: 'Jone doe',
  customerAddress: 'Singaperumal Koil, TN',
  estimatedTime: '25 mins',
  status: 'active',
  strictRoute: false,
  createdAt: new Date(),
}

  ]);

  // ── KEY: Build live tracking orders from active assignments ───
  // Called by tracking.ts — replaces hardcoded orders completely
  getLiveOrders(): LiveTrackingOrder[] {
    return this.assignments()
      .filter(a => a.status === 'active')
      .map(a => {
        const route   = this.getRouteById(a.routeId);
        const vehicle = this.getVehicleById(a.vehicleId);
        if (!route || !vehicle) return null;

        const startWp = route.waypoints[0];
        return {
          assignmentId:    a.id,
          orderId:         a.id,
          routeId:         a.routeId,
          vehicleId:       a.vehicleId,
          vehicleNumber:   vehicle.vehicleNumber,
          driverName:      vehicle.driverName,
          customerName:    a.customerName,
          customerAddress: a.customerAddress,
          estimatedTime:   a.estimatedTime,
          status:          'shipped' as const,
          strictRoute:     a.strictRoute,
          currentPosition: { lat: startWp.lat, lng: startWp.lng },
          waypoints:       route.waypoints,
          routeColor:      route.color || '#3b82f6',
        } as LiveTrackingOrder;
      })
      .filter((o): o is LiveTrackingOrder => o !== null);
  }

  // ── Route CRUD ───────────────────────────────────────────────
  addRoute(r: Omit<MasterRoute, 'id' | 'createdAt'>) {
    const newRoute: MasterRoute = { ...r, id: this.genId('RT'), createdAt: new Date() };
    this.routes.update(list => [...list, newRoute]);
    return newRoute;
  }

  updateRoute(id: string, changes: Partial<MasterRoute>) {
    this.routes.update(list => list.map(r => r.id === id ? { ...r, ...changes } : r));
  }

  deleteRoute(id: string) {
    this.routes.update(list => list.filter(r => r.id !== id));
  }

  getRouteById(id: string) {
    return this.routes().find(r => r.id === id);
  }

  // ── Vehicle CRUD ──────────────────────────────────────────────
  addVehicle(v: Omit<MasterVehicle, 'id' | 'createdAt'>) {
    const newVehicle: MasterVehicle = { ...v, id: this.genId('VH'), createdAt: new Date() };
    this.vehicles.update(list => [...list, newVehicle]);
    return newVehicle;
  }

  updateVehicle(id: string, changes: Partial<MasterVehicle>) {
    this.vehicles.update(list => list.map(v => v.id === id ? { ...v, ...changes } : v));
  }

  deleteVehicle(id: string) {
    this.vehicles.update(list => list.filter(v => v.id !== id));
  }

  getVehicleById(id: string) {
    return this.vehicles().find(v => v.id === id);
  }

  // ── Assignment CRUD ───────────────────────────────────────────
  addAssignment(a: Omit<MasterAssignment, 'id' | 'createdAt'>) {
    const newA: MasterAssignment = { ...a, id: this.genId('AS'), createdAt: new Date() };
    this.assignments.update(list => [...list, newA]);
    this.updateVehicle(a.vehicleId, { status: 'assigned' });
    return newA;
  }

  updateAssignment(id: string, changes: Partial<MasterAssignment>) {
    this.assignments.update(list => list.map(a => a.id === id ? { ...a, ...changes } : a));
  }

  deleteAssignment(id: string) {
    const a = this.assignments().find(x => x.id === id);
    if (a) this.updateVehicle(a.vehicleId, { status: 'available' });
    this.assignments.update(list => list.filter(a => a.id !== id));
  }

  getAssignmentById(id: string) {
    return this.assignments().find(a => a.id === id);
  }

  // ── Helpers ───────────────────────────────────────────────────
  private genId(prefix: string): string {
    return `${prefix}-${String(Date.now()).slice(-4)}`;
  }

  getAvailableVehicles() {
    return this.vehicles().filter(v => v.status === 'available');
  }

  getVehicleTypeIcon(type: string): string {
    return ({ truck: 'bi-truck-front-fill', van: 'bi-truck', bike: 'bi-bicycle', car: 'bi-car-front-fill' } as any)[type] || 'bi-truck';
  }

  getStatusColor(status: string): string {
    return ({ available: '#22c55e', assigned: '#f59e0b', maintenance: '#ef4444', active: '#3b82f6', completed: '#22c55e', cancelled: '#94a3b8' } as any)[status] || '#94a3b8';
  }

  // ── Deviation logic — used by tracking.ts ────────────────────
  isDeviated(
    pos: { lat: number; lng: number },
    waypoints: { lat: number; lng: number }[],
    thresholdKm = 0.5
  ): boolean {
    if (!waypoints || waypoints.length < 2) return false;
    let minDist = Infinity;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const d = this.distanceToSegment(pos, waypoints[i], waypoints[i + 1]);
      if (d < minDist) minDist = d;
    }
    return minDist > thresholdKm;
  }

  private distanceToSegment(
    p: { lat: number; lng: number },
    a: { lat: number; lng: number },
    b: { lat: number; lng: number }
  ): number {
    const A = p.lat - a.lat, B = p.lng - a.lng;
    const C = b.lat - a.lat, D = b.lng - a.lng;
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = lenSq !== 0 ? dot / lenSq : -1;
    let nLat: number, nLng: number;
    if      (param < 0) { nLat = a.lat; nLng = a.lng; }
    else if (param > 1) { nLat = b.lat; nLng = b.lng; }
    else                { nLat = a.lat + param * C; nLng = a.lng + param * D; }
    return this.haversine(p, { lat: nLat, lng: nLng });
  }

  haversine(
    p1: { lat: number; lng: number },
    p2: { lat: number; lng: number }
  ): number {
    const R = 6371;
    const dLat = (p2.lat - p1.lat) * Math.PI / 180;
    const dLng = (p2.lng - p1.lng) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(p1.lat * Math.PI / 180) *
      Math.cos(p2.lat * Math.PI / 180) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
}