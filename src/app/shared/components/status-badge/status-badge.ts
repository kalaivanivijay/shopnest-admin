import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  imports: [CommonModule],
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
})
export class StatusBadge {

    @Input() status: string = '';
  @Input() type: 'order' | 'product' | 'customer' | 'payment' | 'user' = 'order';

  getBadgeClass(): string {
    const statusMap: { [key: string]: string } = {
      // Order statuses
      'pending': 'bg-warning text-dark',
      'processing': 'bg-info text-white',
      'shipped': 'bg-primary text-white',
      'delivered': 'bg-success text-white',
      'cancelled': 'bg-danger text-white',
      // Payment statuses
      'paid': 'bg-success text-white',
      'unpaid': 'bg-danger text-white',
      'refunded': 'bg-secondary text-white',
      // Product/User statuses
      'active': 'bg-success text-white',
      'inactive': 'bg-secondary text-white',
      'draft': 'bg-warning text-dark',
      'blocked': 'bg-danger text-white',
    };
    return statusMap[this.status?.toLowerCase()] || 'bg-secondary text-white';
  }
}
