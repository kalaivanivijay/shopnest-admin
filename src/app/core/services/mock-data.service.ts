import { Injectable } from '@angular/core';
import { Order } from '../../models/order.model';
import { Customer } from '../../models/customer.model';
import { Category, Product } from '../../models/product.model';
import { ChartData, DashboardStats, RecentOrder } from '../../models/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  // ===== DASHBOARD =====
  getDashboardStats(): DashboardStats {
    return {
      totalRevenue: 48295,
      totalOrders: 1284,
      totalCustomers: 3847,
      totalProducts: 256,
      revenueGrowth: 12.5,
      ordersGrowth: 8.2,
      customersGrowth: 5.7,
      productsGrowth: 3.1
    };
  }

  getRevenueChartData(): ChartData {
    return {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      values: [4200, 5800, 4900, 6300, 5500, 7200, 6800, 8100, 7400, 9200, 8600, 10500]
    };
  }

  getRecentOrders(): RecentOrder[] {
    return [
      { id: 1, orderNumber: 'ORD-001', customerName: 'John Smith', total: 299.99, status: 'delivered', date: '2024-01-15' },
      { id: 2, orderNumber: 'ORD-002', customerName: 'Sarah Johnson', total: 149.50, status: 'processing', date: '2024-01-16' },
      { id: 3, orderNumber: 'ORD-003', customerName: 'Mike Davis', total: 89.00, status: 'pending', date: '2024-01-17' },
      { id: 4, orderNumber: 'ORD-004', customerName: 'Emily Brown', total: 450.00, status: 'shipped', date: '2024-01-18' },
      { id: 5, orderNumber: 'ORD-005', customerName: 'David Wilson', total: 199.99, status: 'cancelled', date: '2024-01-19' },

      
    ];
  }

  // ===== CATEGORIES =====
  getCategories(): Category[] {
    return [
      { id: 1, name: 'Electronics', slug: 'electronics', productCount: 45, status: 'active' },
      { id: 2, name: 'Clothing', slug: 'clothing', productCount: 89, status: 'active' },
      { id: 3, name: 'Home & Garden', slug: 'home-garden', productCount: 34, status: 'active' },
      { id: 4, name: 'Sports', slug: 'sports', productCount: 56, status: 'active' },
      { id: 5, name: 'Books', slug: 'books', productCount: 23, status: 'inactive' }
    ];
  }

  // ===== PRODUCTS =====
  getProducts(): Product[] {
    return [
      {
        id: 1, name: 'Wireless Headphones Pro', description: 'Premium wireless headphones with noise cancellation',
        price: 299.99, salePrice: 249.99, category: 'Electronics', categoryId: 1,
        stock: 45, sku: 'WHP-001', images: [], status: 'active',
        createdAt: '2024-01-01', updatedAt: '2024-01-10'
      },
      {
        id: 2, name: 'Running Shoes X200', description: 'Lightweight running shoes for professionals',
        price: 149.99, category: 'Sports', categoryId: 4,
        stock: 120, sku: 'RSX-200', images: [], status: 'active',
        createdAt: '2024-01-02', updatedAt: '2024-01-11'
      },
      {
        id: 3, name: 'Smart Watch Series 5', description: 'Advanced smartwatch with health monitoring',
        price: 399.99, salePrice: 349.99, category: 'Electronics', categoryId: 1,
        stock: 30, sku: 'SWS-005', images: [], status: 'active',
        createdAt: '2024-01-03', updatedAt: '2024-01-12'
      },
      {
        id: 4, name: 'Cotton T-Shirt Classic', description: 'Premium cotton t-shirt in multiple colors',
        price: 29.99, category: 'Clothing', categoryId: 2,
        stock: 200, sku: 'CTC-001', images: [], status: 'active',
        createdAt: '2024-01-04', updatedAt: '2024-01-13'
      },
      {
        id: 5, name: 'Garden Tools Set', description: 'Complete garden tools set for home gardening',
        price: 89.99, category: 'Home & Garden', categoryId: 3,
        stock: 0, sku: 'GTS-001', images: [], status: 'inactive',
        createdAt: '2024-01-05', updatedAt: '2024-01-14'
      }
    ];
  }

  // ===== ORDERS =====
  getOrders(): Order[] {
    return [
      {
        id: 1, orderNumber: 'ORD-001', customerId: 1,
        customerName: 'John Smith', customerEmail: 'john@example.com',
        items: [{ productId: 1, productName: 'Wireless Headphones Pro', quantity: 1, price: 249.99, total: 249.99 }],
        subtotal: 249.99, tax: 25.00, shipping: 10.00, total: 284.99,
        status: 'delivered', paymentStatus: 'paid', paymentMethod: 'Credit Card',
        shippingAddress: { street: '123 Main St', city: 'New York', state: 'NY', zipCode: '10001', country: 'USA' },
        createdAt: '2024-01-15', updatedAt: '2024-01-20'
      },
      {
        id: 2, orderNumber: 'ORD-002', customerId: 2,
        customerName: 'Sarah Johnson', customerEmail: 'sarah@example.com',
        items: [{ productId: 2, productName: 'Running Shoes X200', quantity: 1, price: 149.99, total: 149.99 }],
        subtotal: 149.99, tax: 15.00, shipping: 8.00, total: 172.99,
        status: 'processing', paymentStatus: 'paid', paymentMethod: 'PayPal',
        shippingAddress: { street: '456 Oak Ave', city: 'Los Angeles', state: 'CA', zipCode: '90001', country: 'USA' },
        createdAt: '2024-01-16', updatedAt: '2024-01-17'
      },
      {
        id: 3, orderNumber: 'ORD-003', customerId: 3,
        customerName: 'Mike Davis', customerEmail: 'mike@example.com',
        items: [{ productId: 4, productName: 'Cotton T-Shirt Classic', quantity: 3, price: 29.99, total: 89.97 }],
        subtotal: 89.97, tax: 9.00, shipping: 5.00, total: 103.97,
        status: 'pending', paymentStatus: 'unpaid', paymentMethod: 'Bank Transfer',
        shippingAddress: { street: '789 Pine Rd', city: 'Chicago', state: 'IL', zipCode: '60601', country: 'USA' },
        createdAt: '2024-01-17', updatedAt: '2024-01-17'
      }
    ];
  }

  // ===== CUSTOMERS =====
  getCustomers(): Customer[] {
    return [
      {
        id: 1, name: 'John Smith', email: 'john@example.com', phone: '+1-555-0101',
        address: { street: '123 Main St', city: 'New York', state: 'NY', zipCode: '10001', country: 'USA' },
        totalOrders: 8, totalSpent: 1245.50, status: 'active',
        createdAt: '2023-06-15', lastOrderDate: '2024-01-15'
      },
      {
        id: 2, name: 'Sarah Johnson', email: 'sarah@example.com', phone: '+1-555-0102',
        address: { street: '456 Oak Ave', city: 'Los Angeles', state: 'CA', zipCode: '90001', country: 'USA' },
        totalOrders: 5, totalSpent: 789.00, status: 'active',
        createdAt: '2023-07-20', lastOrderDate: '2024-01-16'
      },
      {
        id: 3, name: 'Mike Davis', email: 'mike@example.com', phone: '+1-555-0103',
        address: { street: '789 Pine Rd', city: 'Chicago', state: 'IL', zipCode: '60601', country: 'USA' },
        totalOrders: 2, totalSpent: 207.94, status: 'active',
        createdAt: '2023-09-10', lastOrderDate: '2024-01-17'
      },
      {
        id: 4, name: 'Emily Brown', email: 'emily@example.com', phone: '+1-555-0104',
        address: { street: '321 Elm St', city: 'Houston', state: 'TX', zipCode: '77001', country: 'USA' },
        totalOrders: 12, totalSpent: 3456.75, status: 'active',
        createdAt: '2023-03-05', lastOrderDate: '2024-01-18'
      },
      {
        id: 5, name: 'David Wilson', email: 'david@example.com', phone: '+1-555-0105',
        address: { street: '654 Maple Dr', city: 'Phoenix', state: 'AZ', zipCode: '85001', country: 'USA' },
        totalOrders: 1, totalSpent: 199.99, status: 'inactive',
        createdAt: '2023-12-01', lastOrderDate: '2024-01-19'
      }
    ];
  }
  


getOrdersChartData(): ChartData {
  return {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    values: [85, 120, 98, 145, 132, 168, 155, 190, 172, 210, 198, 245]
  };
}

getOrderStatusSummary(): { label: string; value: number; color: string }[] {
  return [
    { label: 'Delivered', value: 45, color: '#22c55e' },
    { label: 'Processing', value: 25, color: '#3b82f6' },
    { label: 'Pending', value: 15, color: '#f59e0b' },
    { label: 'Cancelled', value: 10, color: '#ef4444' },
    { label: 'Shipped', value: 5, color: '#8b5cf6' }
  ];
}

//   STEP 11
getLowStockProducts(): { id: number; name: string; stock: number; category: string }[] {
  return [
    { id: 1, name: 'Wireless Headphones Pro', stock: 3, category: 'Electronics' },
    { id: 3, name: 'Smart Watch Series 5', stock: 5, category: 'Electronics' },
    { id: 5, name: 'Garden Tools Set', stock: 0, category: 'Home & Garden' },
    { id: 2, name: 'Running Shoes X200', stock: 7, category: 'Sports' },
  ];
}

getTopSellingProducts(): { id: number; name: string; sales: number; revenue: number; trend: 'up' | 'down' }[] {
  return [
    { id: 3, name: 'Smart Watch Series 5', sales: 234, revenue: 81846, trend: 'up' },
    { id: 1, name: 'Wireless Headphones Pro', sales: 189, revenue: 47246, trend: 'up' },
    { id: 2, name: 'Running Shoes X200', sales: 156, revenue: 23398, trend: 'down' },
    { id: 4, name: 'Cotton T-Shirt Classic', sales: 312, revenue: 9356, trend: 'up' },
  ];
}








}
