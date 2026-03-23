import { Injectable, signal } from '@angular/core';

export interface VehiclePosition {
  lat: number;
  lng: number;
}

export interface TrackingOrder {
  orderId: string;
  customerName: string;
  customerAddress: string;
  status: 'ordered' | 'packed' | 'shipped' | 'delivered';
  vehicleNumber: string;
  driverName: string;
  estimatedTime: string;
  currentPosition: VehiclePosition;
}

export interface RouteWaypoint {
  lat: number;
  lng: number;
}

@Injectable({
  providedIn: 'root',
})
export class TrackingService {

  // Warehouse → Chennai (Koyambedu)
  warehouseLocation: VehiclePosition = { lat: 13.0827, lng: 80.2707 };

  // Customer locations — 6 orders total (4 original + 2 new correct-route)
  customerLocations: VehiclePosition[] = [
    { lat: 14.4426, lng: 79.9865 }, // Index 0: NORTH → Nellore       (ORD-001, deviated ❌)
    { lat: 11.9416, lng: 79.8083 }, // Index 1: EAST  → Pondicherry   (ORD-002, deviated ❌)
    { lat: 9.9252,  lng: 78.1198 }, // Index 2: SOUTH → Madurai       (ORD-003, packed)
    { lat: 11.6643, lng: 78.1460 }, // Index 3: WEST  → Salem         (ORD-004, delivered)
    { lat: 10.7905, lng: 78.7047 }, // Index 4: SOUTH → Trichy        (ORD-005, correct route ✅)
    { lat: 12.9165, lng: 79.1325 }, // Index 5: WEST  → Vellore       (ORD-006, correct route ✅)
  ];

  // Route waypoints — 6 routes total
  routeWaypoints: RouteWaypoint[][] = [

    // ORD-001 → NORTH ↑ Chennai to Nellore (NH-16)
    // simulateMovement goes straight A→B → deviates from this curved route ❌
    [
      { lat: 13.0827, lng: 80.2707 }, // Chennai - Start
      { lat: 13.3647, lng: 80.2137 }, // Thiruvallur
      { lat: 13.6288, lng: 79.9928 }, // Sulurpeta
      { lat: 13.9299, lng: 79.9908 }, // Tada
      { lat: 14.2096, lng: 79.9956 }, // Naidupeta
      { lat: 14.4426, lng: 79.9865 }, // Nellore - End
    ],

    // ORD-002 → EAST → Chennai to Pondicherry (ECR coastal road)
    // simulateMovement goes straight A→B → deviates from this curved route ❌
    [
      { lat: 13.0827, lng: 80.2707 }, // Chennai - Start
      { lat: 12.8185, lng: 80.2278 }, // Sholinganallur
      { lat: 12.6269, lng: 80.1927 }, // Mahabalipuram
      { lat: 12.3074, lng: 79.9925 }, // Tindivanam
      { lat: 11.9416, lng: 79.8083 }, // Pondicherry - End
    ],

    // ORD-003 → SOUTH ↓ Chennai to Madurai (NH-38) — packed, no movement
    [
      { lat: 13.0827, lng: 80.2707 }, // Chennai - Start
      { lat: 12.5204, lng: 79.9194 }, // Tindivanam
      { lat: 11.9416, lng: 79.3193 }, // Villupuram
      { lat: 11.1271, lng: 78.6569 }, // Attur
      { lat: 10.3910, lng: 78.1197 }, // Dindigul
      { lat:  9.9252, lng: 78.1198 }, // Madurai - End
    ],

    // ORD-004 → WEST ← Chennai to Salem (NH-48) — delivered, no movement
    [
      { lat: 13.0827, lng: 80.2707 }, // Chennai - Start
      { lat: 12.9165, lng: 79.1325 }, // Vellore
      { lat: 12.3647, lng: 78.6278 }, // Krishnagiri
      { lat: 11.6643, lng: 78.1460 }, // Salem - End
    ],

    // ORD-005 → SOUTH Chennai to Trichy (NH-38) — CORRECT ROUTE ✅
    // simulateWaypointMovement moves exactly along these waypoints → no deviation
    [
      { lat: 13.0827, lng: 80.2707 }, // Chennai - Start
      { lat: 12.5204, lng: 79.9194 }, // Tindivanam
      { lat: 11.9416, lng: 79.3193 }, // Villupuram
      { lat: 11.1271, lng: 78.6569 }, // Attur
      { lat: 10.7905, lng: 78.7047 }, // Trichy - End
    ],

    // ORD-006 → WEST Chennai to Vellore (NH-48) — CORRECT ROUTE ✅
    // simulateWaypointMovement moves exactly along these waypoints → no deviation
    [
      { lat: 13.0827, lng: 80.2707 }, // Chennai - Start
      { lat: 12.9769, lng: 80.0642 }, // Sriperumbudur
      { lat: 12.9165, lng: 79.1325 }, // Vellore - End
    ],
  ];

  // 6 orders: 2 deviated ❌, 1 packed, 1 delivered, 2 correct route ✅
  trackingOrders: TrackingOrder[] = [
    {
      orderId: 'ORD-001',
      customerName: 'John Smith',
      customerAddress: 'Nellore, Andhra Pradesh',
      status: 'shipped',
      vehicleNumber: 'TN-01-AB-1234',
      driverName: 'Mike Johnson',
      estimatedTime: '25 mins',
      // Mid-way near Thiruvallur — straight movement deviates ❌
      currentPosition: { lat: 13.3647, lng: 80.2137 },
    },
    {
      orderId: 'ORD-002',
      customerName: 'Sarah Davis',
      customerAddress: 'Pondicherry, Tamil Nadu',
      status: 'shipped',
      vehicleNumber: 'TN-07-CD-5678',
      driverName: 'Tom Wilson',
      estimatedTime: '40 mins',
      // Mid-way near Sholinganallur — straight movement deviates ❌
      currentPosition: { lat: 12.8185, lng: 80.2278 },
    },
    {
      orderId: 'ORD-003',
      customerName: 'Mike Brown',
      customerAddress: 'Madurai, Tamil Nadu',
      status: 'packed',
      vehicleNumber: 'TN-33-EF-9012',
      driverName: 'Chris Lee',
      estimatedTime: '55 mins',
      currentPosition: { lat: 13.0827, lng: 80.2707 }, // at warehouse
    },
    {
      orderId: 'ORD-004',
      customerName: 'Emily Clark',
      customerAddress: 'Salem, Tamil Nadu',
      status: 'delivered',
      vehicleNumber: 'TN-45-GH-3456',
      driverName: 'David Park',
      estimatedTime: 'Delivered',
      currentPosition: { lat: 11.6643, lng: 78.1460 }, // at Salem
    },

    // ─────────────────────────────────────────────────────────
    // NEW ORD-005 — follows exact waypoints to Trichy ✅
    // ─────────────────────────────────────────────────────────
    {
      orderId: 'ORD-005',
      customerName: 'Arjun Kumar',
      customerAddress: 'Trichy, Tamil Nadu',
      status: 'shipped',
      vehicleNumber: 'TN-58-PQ-7890',
      driverName: 'Ravi Shankar',
      estimatedTime: '35 mins',
      // Starts at warehouse — will move along waypoints exactly ✅
      currentPosition: { lat: 13.0827, lng: 80.2707 },
    },

    // ─────────────────────────────────────────────────────────
    // NEW ORD-006 — follows exact waypoints to Vellore ✅
    // ─────────────────────────────────────────────────────────
    {
      orderId: 'ORD-006',
      customerName: 'Priya Devi',
      customerAddress: 'Vellore, Tamil Nadu',
      status: 'shipped',
      vehicleNumber: 'TN-23-RS-4567',
      driverName: 'Murugan S',
      estimatedTime: '20 mins',
      // Starts at warehouse — will move along waypoints exactly ✅
      currentPosition: { lat: 13.0827, lng: 80.2707 },
    },
  ];

  // Reactive signal for all vehicle positions
  vehiclePositions = signal<Map<string, VehiclePosition>>(
    new Map(this.trackingOrders.map(o => [o.orderId, o.currentPosition]))
  );

  // Store intervals for cleanup
  private intervalMap = new Map<string, any>();

  getOrderById(orderId: string): TrackingOrder | undefined {
    return this.trackingOrders.find(o => o.orderId === orderId);
  }

  getAllOrders(): TrackingOrder[] {
    return this.trackingOrders;
  }

  getRouteWaypoints(orderIndex: number): RouteWaypoint[] {
    return this.routeWaypoints[orderIndex] ?? [];
  }

  // ─────────────────────────────────────────────────────────────
  // DEVIATION DETECTION
  // Returns true if vehicle is > thresholdKm away from route
  // ─────────────────────────────────────────────────────────────
  isDeviated(
    currentPos: VehiclePosition,
    waypoints: RouteWaypoint[],
    thresholdKm: number = 0.5
  ): boolean {
    if (!waypoints || waypoints.length < 2) return false;

    let minDistance = Infinity;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const dist = this.distanceToSegment(currentPos, waypoints[i], waypoints[i + 1]);
      if (dist < minDistance) minDistance = dist;
    }
    return minDistance > thresholdKm;
  }

  private distanceToSegment(
    point: VehiclePosition,
    segStart: VehiclePosition,
    segEnd: VehiclePosition
  ): number {
    const A = point.lat - segStart.lat;
    const B = point.lng - segStart.lng;
    const C = segEnd.lat - segStart.lat;
    const D = segEnd.lng - segStart.lng;

    const dot   = A * C + B * D;
    const lenSq = C * C + D * D;
    let param   = lenSq !== 0 ? dot / lenSq : -1;

    let nearestLat: number, nearestLng: number;

    if (param < 0) {
      nearestLat = segStart.lat; nearestLng = segStart.lng;
    } else if (param > 1) {
      nearestLat = segEnd.lat;   nearestLng = segEnd.lng;
    } else {
      nearestLat = segStart.lat + param * C;
      nearestLng = segStart.lng + param * D;
    }

    return this.haversineDistance(point, { lat: nearestLat, lng: nearestLng });
  }

  haversineDistance(pos1: VehiclePosition, pos2: VehiclePosition): number {
    const R    = 6371;
    const dLat = (pos2.lat - pos1.lat) * Math.PI / 180;
    const dLng = (pos2.lng - pos1.lng) * Math.PI / 180;
    const a    =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(pos1.lat * Math.PI / 180) *
      Math.cos(pos2.lat * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // ─────────────────────────────────────────────────────────────
  // ORIGINAL simulateMovement — straight line A→B
  // Used by ORD-001, ORD-002 — WILL deviate from road waypoints ❌
  // ─────────────────────────────────────────────────────────────
  simulateMovement(orderId: string, destination: VehiclePosition): void {
    const order = this.getOrderById(orderId);
    if (!order || order.status === 'delivered') return;

    const steps    = 300;
    let step       = 0;
    const startLat = order.currentPosition.lat;
    const startLng = order.currentPosition.lng;
    const destLat  = destination.lat;
    const destLng  = destination.lng;

    const interval = setInterval(() => {
      if (step >= steps) { clearInterval(interval); return; }
      step++;
      const progress = this.easeInOut(step / steps);
      const newLat   = startLat + (destLat - startLat) * progress;
      const newLng   = startLng + (destLng - startLng) * progress;
      order.currentPosition = { lat: newLat, lng: newLng };
      const current = new Map(this.vehiclePositions());
      current.set(orderId, { lat: newLat, lng: newLng });
      this.vehiclePositions.set(current);
    }, 100);

    this.intervalMap.set(orderId, interval);
  }

  // ─────────────────────────────────────────────────────────────
  // NEW simulateWaypointMovement — follows exact waypoints
  // Used by ORD-005, ORD-006 — always ON route → no deviation ✅
  // Moves segment by segment: Start→Wp1→Wp2→...→End
  // ─────────────────────────────────────────────────────────────
  simulateWaypointMovement(orderId: string, waypoints: RouteWaypoint[]): void {
    const order = this.getOrderById(orderId);
    if (!order || order.status === 'delivered' || waypoints.length < 2) return;

    const stepsPerSegment = 80; // steps per road segment
    let segIndex          = 0;

    const moveSegment = () => {
      if (segIndex >= waypoints.length - 1) return; // done

      const segStart = waypoints[segIndex];
      const segEnd   = waypoints[segIndex + 1];
      let step       = 0;

      const interval = setInterval(() => {
        if (step >= stepsPerSegment) {
          clearInterval(interval);
          segIndex++;
          setTimeout(() => moveSegment(), 30); // small gap before next segment
          return;
        }
        step++;
        const progress = this.easeInOut(step / stepsPerSegment);

        // Interpolate exactly along this road segment → always on route ✅
        const newLat = segStart.lat + (segEnd.lat - segStart.lat) * progress;
        const newLng = segStart.lng + (segEnd.lng - segStart.lng) * progress;

        order.currentPosition = { lat: newLat, lng: newLng };
        const current = new Map(this.vehiclePositions());
        current.set(orderId, { lat: newLat, lng: newLng });
        this.vehiclePositions.set(current);
      }, 120); // 120ms per step for natural movement speed
    };

    moveSegment(); // kick off from first segment
  }

  private easeInOut(t: number): number {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  getStatusSteps(status: string) {
    const steps = [
      { key: 'ordered',   label: 'Order Placed', icon: 'bi-bag-check',   time: '10:00 AM' },
      { key: 'packed',    label: 'Packed',        icon: 'bi-box-seam',    time: '11:30 AM' },
      { key: 'shipped',   label: 'On the Way',    icon: 'bi-truck',       time: '01:00 PM' },
      { key: 'delivered', label: 'Delivered',     icon: 'bi-house-check', time: '03:30 PM' },
    ];
    const statusOrder  = ['ordered', 'packed', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(status);
    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active:    index === currentIndex,
    }));
  }
}