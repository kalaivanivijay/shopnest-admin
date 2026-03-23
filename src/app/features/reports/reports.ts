import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  selector: 'app-reports',
  imports: [CommonModule],
  templateUrl: './reports.html',
  styleUrl: './reports.scss',
})
export class Reports implements OnInit {
  private mockData = inject(MockDataService);

  activeTab = signal<string>('sales');
  isLoading = signal<boolean>(true);

  // Sales Data
  salesData = signal<{ month: string; revenue: number; orders: number; growth: number }[]>([]);

  // Product Data
  productData = signal<{ name: string; sales: number; revenue: number; category: string; trend: 'up' | 'down' }[]>([]);

  // Customer Data
  customerData = signal<{ month: string; newCustomers: number; returning: number }[]>([]);

  // Summary Stats
  totalRevenue = signal<number>(0);
  totalOrders = signal<number>(0);
  avgOrderValue = signal<number>(0);
  totalCustomers = signal<number>(0);

  tabs = [
    { label: 'Sales Report', value: 'sales', icon: 'bi-bar-chart-fill' },
    { label: 'Products', value: 'products', icon: 'bi-box-seam-fill' },
    { label: 'Customers', value: 'customers', icon: 'bi-people-fill' }
  ];

  ngOnInit(): void {
    setTimeout(() => {
      this.loadData();
      this.isLoading.set(false);
    }, 500);
  }

  loadData(): void {
    const revenueChart = this.mockData.getRevenueChartData();
    const ordersChart = this.mockData.getOrdersChartData();

    this.salesData.set(
      revenueChart.labels.map((month, i) => ({
        month,
        revenue: revenueChart.values[i],
        orders: ordersChart.values[i],
        growth: parseFloat((Math.random() * 20 - 5).toFixed(1))
      }))
    );

    this.productData.set(
      this.mockData.getTopSellingProducts().map(p => ({
        name: p.name,
        sales: p.sales,
        revenue: p.revenue,
        category: 'Electronics',
        trend: p.trend
      }))
    );

    this.customerData.set([
      { month: 'Jan', newCustomers: 45, returning: 120 },
      { month: 'Feb', newCustomers: 62, returning: 145 },
      { month: 'Mar', newCustomers: 58, returning: 132 },
      { month: 'Apr', newCustomers: 74, returning: 168 },
      { month: 'May', newCustomers: 69, returning: 155 },
      { month: 'Jun', newCustomers: 85, returning: 189 },
      { month: 'Jul', newCustomers: 91, returning: 201 },
      { month: 'Aug', newCustomers: 78, returning: 215 },
      { month: 'Sep', newCustomers: 95, returning: 198 },
      { month: 'Oct', newCustomers: 102, returning: 234 },
      { month: 'Nov', newCustomers: 88, returning: 246 },
      { month: 'Dec', newCustomers: 115, returning: 278 }
    ]);

    const stats = this.mockData.getDashboardStats();
    this.totalRevenue.set(stats.totalRevenue);
    this.totalOrders.set(stats.totalOrders);
    this.avgOrderValue.set(parseFloat((stats.totalRevenue / stats.totalOrders).toFixed(2)));
    this.totalCustomers.set(stats.totalCustomers);
  }

  setTab(tab: string): void {
    this.activeTab.set(tab);
  }

  getMaxRevenue(): number {
    return Math.max(...this.salesData().map(d => d.revenue));
  }

  getBarWidth(value: number, max: number): number {
    return (value / max) * 100;
  }

  getTotalSalesRevenue(): number {
    return this.salesData().reduce((sum, d) => sum + d.revenue, 0);
  }

  getTotalSalesOrders(): number {
    return this.salesData().reduce((sum, d) => sum + d.orders, 0);
  }

  getMaxCustomers(): number {
    return Math.max(...this.customerData().map(d => d.newCustomers + d.returning));
  }

  getNewCustomersWidth(item: { newCustomers: number; returning: number }): number {
    return this.getBarWidth(item.newCustomers, this.getMaxCustomers());
  }

  getReturningWidth(item: { newCustomers: number; returning: number }): number {
    return this.getBarWidth(item.returning, this.getMaxCustomers());
  }

  formatRevenue(value: number): string {
    if (value >= 1000) return '$' + (value / 1000).toFixed(1) + 'K';
    return '$' + value;
  }
}
