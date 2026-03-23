import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Order } from '../../../models/order.model';

@Component({
  selector: 'app-order-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.scss',
})
export class OrderDetail implements OnInit {
  private mockData = inject(MockDataService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);

  order = signal<Order | null>(null);
  isLoading = signal<boolean>(true);
  orderNotFound = signal<boolean>(false);
  showStatusModal = signal<boolean>(false);
  selectedStatus = signal<string>('');

  orderStatuses = [
    { value: 'pending', label: 'Pending', icon: 'bi-clock', color: '#f59e0b' },
    { value: 'processing', label: 'Processing', icon: 'bi-gear', color: '#3b82f6' },
    { value: 'shipped', label: 'Shipped', icon: 'bi-truck', color: '#8b5cf6' },
    { value: 'delivered', label: 'Delivered', icon: 'bi-check-circle', color: '#22c55e' },
    { value: 'cancelled', label: 'Cancelled', icon: 'bi-x-circle', color: '#ef4444' }
  ];

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    setTimeout(() => {
      const orders = this.mockData.getOrders();
      const found = orders.find(o => o.id === id);
      if (found) {
        this.order.set(found);
        this.selectedStatus.set(found.status);
      } else {
        this.orderNotFound.set(true);
      }
      this.isLoading.set(false);
    }, 400);
  }

  openStatusModal(): void {
    this.showStatusModal.set(true);
  }

  closeStatusModal(): void {
    this.showStatusModal.set(false);
  }

  onStatusUpdate(status: string): void {
    this.selectedStatus.set(status);
    this.order.update(o => o ? { ...o, status: status as any } : o);
    this.toastService.success(`Order status updated to "${status}"!`);
    this.showStatusModal.set(false);
  }

  getOrderStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'pending': 'badge-pending',
      'processing': 'badge-processing',
      'shipped': 'badge-shipped',
      'delivered': 'badge-delivered',
      'cancelled': 'badge-cancelled'
    };
    return classes[status] || 'badge-default';
  }

  getPaymentStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'paid': 'badge-paid',
      'unpaid': 'badge-unpaid',
      'refunded': 'badge-refunded'
    };
    return classes[status] || '';
  }

  getProgressStep(status: string): number {
    const steps: { [key: string]: number } = {
      'pending': 1, 'processing': 2, 'shipped': 3, 'delivered': 4, 'cancelled': 0
    };
    return steps[status] || 0;
  }
}
