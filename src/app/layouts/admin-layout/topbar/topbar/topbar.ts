import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Authservice } from '../../../../core/services/authservice';

@Component({
  selector: 'app-topbar',
  imports: [CommonModule, RouterLink],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
})
export class Topbar {
 @Output() menuToggle = new EventEmitter<void>();
  private authService = inject(Authservice);
  private router = inject(Router);

  showNotifications = false;
  showProfile = false;

  notifications = [
    { id: 1, text: 'New order #ORD-1290 received', time: '2m ago', icon: 'bi-bag-check', color: '#22c55e' },
    { id: 2, text: 'Low stock: Wireless Headphones', time: '15m ago', icon: 'bi-exclamation-triangle', color: '#f59e0b' },
    { id: 3, text: 'Customer review submitted', time: '1h ago', icon: 'bi-star', color: '#3b82f6' },
    { id: 4, text: 'Monthly report is ready', time: '3h ago', icon: 'bi-file-earmark-bar-graph', color: '#8b5cf6' }
  ];

  onMenuToggle() {
    this.menuToggle.emit();
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    this.showProfile = false;
  }

  toggleProfile() {
    this.showProfile = !this.showProfile;
    this.showNotifications = false;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
