// src/app/layouts/admin-layout/sidebar/sidebar.ts
// KEY CHANGE: navItems now filtered by permissions (module:action)
// instead of role name strings — matches your backend RBAC system

import { CommonModule }    from '@angular/common';
import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Authservice }     from '../../core/services/authservice';

interface NavItem {
  label:      string;
  icon:       string;
  route:      string;
  badge?:     number;
  module?:    string;   // ✅ matches your DB modules.slug
  action?:    string;   // ✅ matches your DB permissions.action (default: 'view')
  alwaysShow?: boolean; // for items that don't need permission check
}

@Component({
  selector:    'app-sidebar',
  imports:     [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl:    './sidebar.scss',
})
export class Sidebar {
  @Input()  isCollapsed: boolean = false;
  @Input()  isMobile:    boolean = false;
  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() closeSidebar  = new EventEmitter<void>();

  showLogoutPopup = signal<boolean>(false);

  constructor(public authService: Authservice) {}

  // ── ALL NAV ITEMS — module matches your DB modules.slug ───────────────────
  allNavItems: NavItem[] = [
    {
      label:  'Dashboard',
      icon:   'bi bi-grid-1x2-fill',
      route:  '/admin/dashboard',
      module: 'dashboard',
      action: 'view',
    },
    {
      label:  'Products',
      icon:   'bi bi-box-seam-fill',
      route:  '/admin/products',
      module: 'products',
      action: 'view',
    },
    {
      label:  'Orders',
      icon:   'bi bi-bag-check-fill',
      route:  '/admin/orders',
      badge:  5,
      module: 'orders',
      action: 'view',
    },
    {
      label:  'Customers',
      icon:   'bi bi-people-fill',
      route:  '/admin/customers',
      module: 'customers',
      action: 'view',
    },
    {
      label:  'Reports',
      icon:   'bi bi-bar-chart-fill',
      route:  '/admin/reports',
      module: 'reports',
      action: 'view',
    },
    {
      label:  'Users',
      icon:   'bi bi-people-fill',
      route:  '/admin/users',
      module: 'users',
      action: 'view',
    },
    {
      label:  'Tracking',
      icon:   'bi bi-geo-alt-fill',
      route:  '/admin/tracking',
      module: 'tracking',
      action: 'view',
    },
    {
      label:  'Master',
      icon:   'bi bi-map-fill',
      route:  '/admin/master',
      module: 'master',
      action: 'view',
    },
    {
      label:  'Settings',
      icon:   'bi bi-gear-fill',
      route:  '/admin/settings',
      module: 'settings',
      action: 'view',
    },
  ];

  // ── FILTER nav items by permission ────────────────────────────────────────
  // Only shows nav items where user's role has module+action in DB
  get navItems(): NavItem[] {
    return this.allNavItems.filter(item => {
      if (item.alwaysShow) return true;
      if (!item.module)    return true;
      return this.authService.hasPermission(
        item.module,
        item.action ?? 'view',
      );
    });
  }

  openStore(): void { window.open('/products', '_blank'); }
  onToggle():  void { this.toggleSidebar.emit(); }
  onNavClick(): void { this.closeSidebar.emit(); }

  confirmLogout(): void { this.showLogoutPopup.set(true);  }
  cancelLogout():  void { this.showLogoutPopup.set(false); }

  onLogout(): void {
    this.showLogoutPopup.set(false);
    this.authService.logout();
  }
}