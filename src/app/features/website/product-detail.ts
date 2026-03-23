import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MockDataService } from '../../core/services/mock-data.service';
import { Product } from '../../models/product.model';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss',
})
export class ProductDetail implements OnInit {

private toast = inject(ToastService);


  private mockData = inject(MockDataService);
  private route = inject(ActivatedRoute);

  product = signal<Product | null>(null);
  quantity = signal<number>(1);
  selectedTab = signal<string>('description');
  addedToCart = signal<boolean>(false);

  relatedProducts = this.mockData.getProducts().slice(0, 3);

  reviews = [
    { id: 1, name: 'John Smith', rating: 5, date: '2024-01-10', comment: 'Excellent product! Exactly as described. Fast shipping and great quality.' },
    { id: 2, name: 'Sarah Johnson', rating: 4, date: '2024-01-08', comment: 'Very happy with this purchase. Good value for money.' },
    { id: 3, name: 'Mike Davis', rating: 5, date: '2024-01-05', comment: 'Amazing quality! Will definitely buy again.' },
  ];

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    const found = this.mockData.getProducts().find(p => p.id === id);
    this.product.set(found ?? this.mockData.getProducts()[0]);
  }

  increaseQty() { if (this.quantity() < 10) this.quantity.update(v => v + 1); }
  decreaseQty() { if (this.quantity() > 1) this.quantity.update(v => v - 1); }
  setTab(tab: string) { this.selectedTab.set(tab); }

addToCart() {
  this.addedToCart.set(true);
  this.toast.success(`${this.product()?.name} added to cart!`);
  setTimeout(() => this.addedToCart.set(false), 2000);
}

  getStars(rating: number) {
    return Array(5).fill(0).map((_, i) => i < rating ? 'full' : 'empty');
  }
}