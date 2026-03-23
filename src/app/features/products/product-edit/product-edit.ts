import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Category, Product } from '../../../models/product.model';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-product-edit',
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './product-edit.html',
  styleUrl: './product-edit.scss',
})
export class ProductEdit implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private mockData = inject(MockDataService);
  private toastService = inject(ToastService);

  categories = signal<Category[]>([]);
  isLoading = signal<boolean>(true);
  isSaving = signal<boolean>(false);
  imagePreview = signal<string | null>(null);
  product = signal<Product | null>(null);
  productNotFound = signal<boolean>(false);

  productForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    price: ['', [Validators.required, Validators.min(0.01)]],
    salePrice: [''],
    categoryId: ['', Validators.required],
    stock: ['', [Validators.required, Validators.min(0)]],
    sku: ['', [Validators.required, Validators.minLength(3)]],
    status: ['active', Validators.required]
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.categories.set(this.mockData.getCategories());

    setTimeout(() => {
      const products = this.mockData.getProducts();
      const found = products.find(p => p.id === id);

      if (found) {
        this.product.set(found);
        this.productForm.patchValue({
          name: found.name,
          description: found.description,
          price: found.price,
          salePrice: found.salePrice || '',
          categoryId: found.categoryId,
          stock: found.stock,
          sku: found.sku,
          status: found.status
        });
      } else {
        this.productNotFound.set(true);
      }

      this.isLoading.set(false);
    }, 400);
  }

  get name() { return this.productForm.get('name'); }
  get description() { return this.productForm.get('description'); }
  get price() { return this.productForm.get('price'); }
  get categoryId() { return this.productForm.get('categoryId'); }
  get stock() { return this.productForm.get('stock'); }
  get sku() { return this.productForm.get('sku'); }
  get status() { return this.productForm.get('status'); }

  onImageChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.imagePreview.set(null);
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.toastService.error('Please fix the form errors before updating.');
      return;
    }

    this.isSaving.set(true);

    setTimeout(() => {
      this.toastService.success(`"${this.productForm.value.name}" updated successfully!`);
      this.isSaving.set(false);
      this.router.navigate(['/admin/products']);
    }, 800);
  }

  isFieldInvalid(field: string): boolean {
    const control = this.productForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  isFieldValid(field: string): boolean {
    const control = this.productForm.get(field);
    return !!(control?.valid && control?.touched);
  }

}