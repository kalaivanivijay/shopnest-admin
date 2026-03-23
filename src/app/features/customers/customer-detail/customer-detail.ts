import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { Customer } from '../../../models/customer.model';
import { Order } from '../../../models/order.model';

@Component({
  selector: 'app-customer-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './customer-detail.html',
  styleUrl: './customer-detail.scss',
})
export class CustomerDetail implements OnInit {
  private mockData = inject(MockDataService);
  private route = inject(ActivatedRoute);

  customer = signal<Customer | null>(null);
  customerOrders = signal<Order[]>([]);
  isLoading = signal<boolean>(true);
  customerNotFound = signal<boolean>(false);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    setTimeout(() => {
      const customers = this.mockData.getCustomers();
      const found = customers.find(c => c.id === id);
      if (found) {
        this.customer.set(found);
        const orders = this.mockData.getOrders();
        this.customerOrders.set(
          orders.filter(o => o.customerId === id)
        );
      } else {
        this.customerNotFound.set(true);
      }
      this.isLoading.set(false);
    }, 400);
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'active': 'badge-active',
      'inactive': 'badge-inactive',
      'blocked': 'badge-blocked'
    };
    return classes[status] || '';
  }

  getOrderStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'pending': 'badge-pending',
      'processing': 'badge-processing',
      'shipped': 'badge-shipped',
      'delivered': 'badge-delivered',
      'cancelled': 'badge-cancelled'
    };
    return classes[status] || '';
  }

  getAverageOrderValue(): number {
    const orders = this.customerOrders();
    if (!orders.length) return 0;
    const total = orders.reduce((sum, o) => sum + o.total, 0);
    return total / orders.length;
  }
}