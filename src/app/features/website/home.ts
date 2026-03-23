import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {

    private mockData = inject(MockDataService);
  products = this.mockData.getProducts().slice(0, 4);

  categories = [
    { name: 'Electronics', icon: 'bi-lightning-charge', color: '#4f46e5', bg: '#eef2ff', count: 45 },
    { name: 'Clothing', icon: 'bi-bag-heart', color: '#22c55e', bg: '#f0fdf4', count: 89 },
    { name: 'Sports', icon: 'bi-trophy', color: '#f59e0b', bg: '#fffbeb', count: 56 },
    { name: 'Home & Garden', icon: 'bi-house-heart', color: '#3b82f6', bg: '#eff6ff', count: 34 },
    { name: 'Books', icon: 'bi-book', color: '#8b5cf6', bg: '#f5f3ff', count: 23 },
    { name: 'Beauty', icon: 'bi-stars', color: '#ec4899', bg: '#fdf2f8', count: 67 }
  ];

  features = [
    { icon: 'bi-truck', title: 'Free Shipping', desc: 'On orders over $50', color: '#4f46e5' },
    { icon: 'bi-arrow-repeat', title: 'Easy Returns', desc: '30-day return policy', color: '#22c55e' },
    { icon: 'bi-shield-check', title: 'Secure Payment', desc: '100% secure checkout', color: '#f59e0b' },
    { icon: 'bi-headset', title: '24/7 Support', desc: 'Always here to help', color: '#3b82f6' }
  ];
 

}
