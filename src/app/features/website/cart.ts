import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';


interface CartItem {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  sku: string;
}




@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart {

   private toast = inject(ToastService);

cartItems = signal<CartItem[]>([
    { id: 1, name: 'Wireless Headphones Pro', category: 'Electronics', price: 249.99, quantity: 1, sku: 'WHP-001' },
    { id: 2, name: 'Running Shoes X200', category: 'Sports', price: 149.99, quantity: 2, sku: 'RSX-200' },
    { id: 3, name: 'Smart Watch Series 5', category: 'Electronics', price: 349.99, quantity: 1, sku: 'SWS-005' },
  ]);

  couponCode = signal<string>('');
  couponApplied = signal<boolean>(false);
  couponDiscount = signal<number>(0);

  subtotal = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  shipping = computed(() => this.subtotal() >= 50 ? 0 : 9.99);

  discount = computed(() =>
    this.couponApplied() ? this.subtotal() * this.couponDiscount() : 0
  );

  total = computed(() =>
    this.subtotal() + this.shipping() - this.discount()
  );

  increaseQty(id: number) {
    this.cartItems.update(items =>
      items.map(item => item.id === id && item.quantity < 10
        ? { ...item, quantity: item.quantity + 1 }
        : item
      )
    );
  }

  decreaseQty(id: number) {
    this.cartItems.update(items =>
      items.map(item => item.id === id && item.quantity > 1
        ? { ...item, quantity: item.quantity - 1 }
        : item
      )
    );
  }
  removeItem(id: number) {
    this.cartItems.update(items => items.filter(item => item.id !== id));
    this.toast.success('Item removed from cart');
  }

  applyCoupon() {
      if (this.couponCode().toUpperCase() === 'SHOPNEST20') {
      this.couponApplied.set(true);
      this.couponDiscount.set(0.2);
      this.toast.success('Coupon applied! You save 20%');
    } else {
      this.toast.error('Invalid coupon code');
    }
  }

  removeCoupon() {
    this.couponApplied.set(false);
    this.couponDiscount.set(0);
    this.couponCode.set('');
    this.toast.info('Coupon removed');
  }




}
