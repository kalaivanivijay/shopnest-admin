import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Category } from '../../../models/product.model';

@Component({
  selector: 'app-product-categories',
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule],
  templateUrl: './product-categories.html',
  styleUrl: './product-categories.scss',
})
export class ProductCategories implements OnInit {
  private mockData = inject(MockDataService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  categories = signal<Category[]>([]);
  isLoading = signal<boolean>(true);
  showAddModal = signal<boolean>(false);
  showEditModal = signal<boolean>(false);
  showDeleteModal = signal<boolean>(false);
  selectedCategory = signal<Category | null>(null);
  searchQuery = signal<string>('');

  categoryForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    status: ['active', Validators.required]
  });

  filteredCategories = computed(() => {
    const query = this.searchQuery().toLowerCase();
    if (!query) return this.categories();
    return this.categories().filter(c =>
      c.name.toLowerCase().includes(query)
    );
  });

  ngOnInit(): void {
    setTimeout(() => {
      this.categories.set(this.mockData.getCategories());
      this.isLoading.set(false);
    }, 400);
  }

  get name() { return this.categoryForm.get('name'); }

  onSearch(query: string): void {
    this.searchQuery.set(query);
  }

  openAddModal(): void {
    this.categoryForm.reset({ status: 'active' });
    this.showAddModal.set(true);
  }

  openEditModal(category: Category): void {
    this.selectedCategory.set(category);
    this.categoryForm.patchValue({
      name: category.name,
      description: category.description || '',
      status: category.status
    });
    this.showEditModal.set(true);
  }

  openDeleteModal(category: Category): void {
    this.selectedCategory.set(category);
    this.showDeleteModal.set(true);
  }

  onAddConfirmed(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const newCategory: Category = {
      id: Date.now(),
      name: this.categoryForm.value.name,
      slug: this.categoryForm.value.name.toLowerCase().replace(/\s+/g, '-'),
      description: this.categoryForm.value.description,
      productCount: 0,
      status: this.categoryForm.value.status
    };

    this.categories.update(cats => [...cats, newCategory]);
    this.toastService.success(`Category "${newCategory.name}" added successfully!`);
    this.showAddModal.set(false);
    this.categoryForm.reset({ status: 'active' });
  }

  onEditConfirmed(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const selected = this.selectedCategory();
    if (selected) {
      this.categories.update(cats =>
        cats.map(c => c.id === selected.id ? {
          ...c,
          name: this.categoryForm.value.name,
          description: this.categoryForm.value.description,
          status: this.categoryForm.value.status
        } : c)
      );
      this.toastService.success(`Category updated successfully!`);
    }

    this.showEditModal.set(false);
    this.selectedCategory.set(null);
  }

  onDeleteConfirmed(): void {
    const selected = this.selectedCategory();
    if (selected) {
      this.categories.update(cats => cats.filter(c => c.id !== selected.id));
      this.toastService.success(`Category "${selected.name}" deleted!`);
    }
    this.showDeleteModal.set(false);
    this.selectedCategory.set(null);
  }

  closeModals(): void {
    this.showAddModal.set(false);
    this.showEditModal.set(false);
    this.showDeleteModal.set(false);
    this.selectedCategory.set(null);
  }

  getStatusClass(status: string): string {
    return status === 'active' ? 'badge-active' : 'badge-inactive';
  }

  isFieldInvalid(field: string): boolean {
    const control = this.categoryForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

}
