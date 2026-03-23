import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  selector: 'app-product-listing',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './product-listing.html',
  styleUrl: './product-listing.scss',
})
export class ProductListing {
   private mockData = inject(MockDataService);

  allProducts = this.mockData.getProducts();
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('All');
  sortBy = signal<string>('default');
  minPrice = signal<number>(0);
  maxPrice = signal<number>(1000);

  categories = ['All', 'Electronics', 'Clothing', 'Sports', 'Home & Garden', 'Books'];

  filteredProducts = computed(() => {
    let products = [...this.allProducts];

    if (this.selectedCategory() !== 'All') {
      products = products.filter(p => p.category === this.selectedCategory());
    }

    if (this.searchQuery()) {
      const q = this.searchQuery().toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    products = products.filter(p => {
      const price = p.salePrice ?? p.price;
      return price >= this.minPrice() && price <= this.maxPrice();
    });

    switch (this.sortBy()) {
      case 'price-asc': return products.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
      case 'price-desc': return products.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
      case 'name': return products.sort((a, b) => a.name.localeCompare(b.name));
      default: return products;
    }
  });

  setCategory(cat: string) { this.selectedCategory.set(cat); }
  setSort(val: string) { this.sortBy.set(val); }
  setSearch(val: string) { this.searchQuery.set(val); }

}
