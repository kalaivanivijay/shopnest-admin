import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Customer } from '../../../models/customer.model';

@Component({
  selector: 'app-customer-list',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.scss',
})
export class CustomerList implements OnInit {
  private mockData = inject(MockDataService);
  private toastService = inject(ToastService);

  Math = Math;
  customers = signal<Customer[]>([]);
  isLoading = signal<boolean>(true);
  searchQuery = signal<string>('');
  selectedStatus = signal<string>('');
  currentPage = signal<number>(1);
  itemsPerPage = 8;
  showDeleteModal = signal<boolean>(false);
  customerToDelete = signal<Customer | null>(null);

  filteredCustomers = computed(() => {
    let result = this.customers();

    if (this.searchQuery()) {
      const query = this.searchQuery().toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query)
      );
    }

    if (this.selectedStatus()) {
      result = result.filter(c => c.status === this.selectedStatus());
    }

    return result;
  });

  paginatedCustomers = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    return this.filteredCustomers().slice(start, start + this.itemsPerPage);
  });

  totalPages = computed(() =>
    Math.ceil(this.filteredCustomers().length / this.itemsPerPage)
  );

  pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );

  ngOnInit(): void {
    setTimeout(() => {
      this.customers.set(this.mockData.getCustomers());
      this.isLoading.set(false);
    }, 400);
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
  }

  onStatusFilter(status: string): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  confirmDelete(customer: Customer): void {
    this.customerToDelete.set(customer);
    this.showDeleteModal.set(true);
  }

  onDeleteConfirmed(): void {
    const customer = this.customerToDelete();
    if (customer) {
      this.customers.update(c => c.filter(x => x.id !== customer.id));
      this.toastService.success(`"${customer.name}" removed successfully!`);
    }
    this.showDeleteModal.set(false);
    this.customerToDelete.set(null);
  }

  onDeleteCancelled(): void {
    this.showDeleteModal.set(false);
    this.customerToDelete.set(null);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedStatus.set('');
    this.currentPage.set(1);
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'active': 'badge-active',
      'inactive': 'badge-inactive',
      'blocked': 'badge-blocked'
    };
    return classes[status] || 'badge-default';
  }

  getTotalRevenue(): number {
    return this.customers().reduce((sum, c) => sum + c.totalSpent, 0);
  }
}