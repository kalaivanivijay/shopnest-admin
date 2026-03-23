import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Category, Product } from '../../../models/product.model';

@Component({
  selector: 'app-product-list',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList implements OnInit {
    Math = Math; // 👈 Add this line

   private mockData = inject(MockDataService);
  private toastService = inject(ToastService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  isLoading = signal<boolean>(true);
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('');
  selectedStatus = signal<string>('');
  currentPage = signal<number>(1);
  itemsPerPage = 5;
  showDeleteModal = signal<boolean>(false);
  productToDelete = signal<Product | null>(null);

  filteredProducts = computed(() => {
    let result = this.products();

    if (this.searchQuery()) {
      const query = this.searchQuery().toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }

    if (this.selectedCategory()) {
      result = result.filter(p => p.category === this.selectedCategory());
    }

    if (this.selectedStatus()) {
      result = result.filter(p => p.status === this.selectedStatus());
    }

    return result;
  });

  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    return this.filteredProducts().slice(start, start + this.itemsPerPage);
  });

  totalPages = computed(() =>
    Math.ceil(this.filteredProducts().length / this.itemsPerPage)
  );

  pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );

  ngOnInit(): void {
    setTimeout(() => {
      this.products.set(this.mockData.getProducts());
      this.categories.set(this.mockData.getCategories());
      this.isLoading.set(false);
    }, 400);
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
  }

  onCategoryFilter(category: string): void {
    this.selectedCategory.set(category);
    this.currentPage.set(1);
  }

  onStatusFilter(status: string): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  confirmDelete(product: Product): void {
    this.productToDelete.set(product);
    this.showDeleteModal.set(true);
  }

  onDeleteConfirmed(): void {
    const product = this.productToDelete();
    if (product) {
      this.products.update(products =>
        products.filter(p => p.id !== product.id)
      );
      this.toastService.success(`"${product.name}" deleted successfully!`);
    }
    this.showDeleteModal.set(false);
    this.productToDelete.set(null);
  }

  onDeleteCancelled(): void {
    this.showDeleteModal.set(false);
    this.productToDelete.set(null);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('');
    this.selectedStatus.set('');
    this.currentPage.set(1);
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'active': 'badge-active',
      'inactive': 'badge-inactive',
      'draft': 'badge-draft'
    };
    return classes[status] || 'badge-default';
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'stock-out';
    if (stock <= 10) return 'stock-low';
    return 'stock-ok';
  }

}
