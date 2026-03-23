import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../core/services/mock-data.service';
import { ChartData, DashboardStats, RecentOrder } from '../../models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit{
   private mockData = inject(MockDataService);

  stats!: DashboardStats;
  recentOrders: RecentOrder[] = [];
  revenueChart!: ChartData;
  ordersChart!: ChartData;
  orderStatusSummary: { label: string; value: number; color: string }[] = [];
  lowStockProducts: { id: number; name: string; stock: number; category: string }[] = [];
  topSellingProducts: { id: number; name: string; sales: number; revenue: number; trend: 'up' | 'down' }[] = [];
  isLoading = true;

  ngOnInit(): void {
    setTimeout(() => {
      this.stats = this.mockData.getDashboardStats();
      this.recentOrders = this.mockData.getRecentOrders();
      this.revenueChart = this.mockData.getRevenueChartData();
      this.ordersChart = this.mockData.getOrdersChartData();
      this.orderStatusSummary = this.mockData.getOrderStatusSummary();
      this.lowStockProducts = this.mockData.getLowStockProducts();
      this.topSellingProducts = this.mockData.getTopSellingProducts();
      this.isLoading = false;
    }, 600);
  }

  getStatValue(key: string): number {
    return this.stats ? (this.stats as any)[key] : 0;
  }

  getGrowthValue(key: string): number {
    return this.stats ? (this.stats as any)[key] : 0;
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'delivered': 'badge-delivered',
      'processing': 'badge-processing',
      'pending': 'badge-pending',
      'shipped': 'badge-shipped',
      'cancelled': 'badge-cancelled'
    };
    return classes[status] || 'badge-default';
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'stock-out';
    if (stock <= 5) return 'stock-critical';
    return 'stock-low';
  }

  getStockLabel(stock: number): string {
    if (stock === 0) return 'Out of Stock';
    if (stock <= 5) return 'Critical';
    return 'Low Stock';
  }

  formatCurrency(value: number): string {
    return '$' + value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  formatRevenue(value: number): string {
    if (value >= 1000) {
      return '$' + (value / 1000).toFixed(1) + 'K';
    }
    return '$' + value;
  }

  getMaxValue(values: number[]): number {
    return Math.max(...values);
  }

  getBarHeight(value: number, values: number[]): number {
    return (value / this.getMaxValue(values)) * 100;
  }

  getLinePoints(values: number[]): string {
    const max = this.getMaxValue(values);
    const width = 600;
    const height = 160;
    const stepX = width / (values.length - 1);
    return values.map((val, i) => {
      const x = i * stepX;
      const y = height - (val / max) * height;
      return `${x},${y}`;
    }).join(' ');
  }

  getAreaPoints(values: number[]): string {
    const max = this.getMaxValue(values);
    const width = 600;
    const height = 160;
    const stepX = width / (values.length - 1);
    const points = values.map((val, i) => {
      const x = i * stepX;
      const y = height - (val / max) * height;
      return `${x},${y}`;
    });
    return `0,${height} ${points.join(' ')} ${width},${height}`;
  }

  getDonutDasharray(value: number): string {
    const total = this.orderStatusSummary.reduce((sum, s) => sum + s.value, 0);
    const circumference = 2 * Math.PI * 54;
    const dash = (value / total) * circumference;
    return `${dash} ${circumference - dash}`;
  }

  getDonutOffset(index: number): string {
    const total = this.orderStatusSummary.reduce((sum, s) => sum + s.value, 0);
    const circumference = 2 * Math.PI * 54;
    let offset = circumference * 0.25;
    for (let i = 0; i < index; i++) {
      offset -= (this.orderStatusSummary[i].value / total) * circumference;
    }
    return `${offset}`;
  }

  getTotalOrders(): number {
    return this.orderStatusSummary.reduce((sum, s) => sum + s.value, 0);
  }

}
