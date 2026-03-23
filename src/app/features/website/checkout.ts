import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
})
export class Checkout {
   private fb = inject(FormBuilder);
   Math = Math;  // ← ADD THIS LINE

  currentStep = signal<number>(1);
  orderPlaced = signal<boolean>(false);
  isProcessing = signal<boolean>(false);
  selectedPayment = signal<string>('card');

  orderItems = [
    { name: 'Wireless Headphones Pro', price: 249.99, quantity: 1 },
    { name: 'Running Shoes X200', price: 149.99, quantity: 2 },
    { name: 'Smart Watch Series 5', price: 349.99, quantity: 1 },
  ];

  subtotal = computed(() =>
    this.orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  shipping = 0;
  tax = computed(() => this.subtotal() * 0.08);
  total = computed(() => this.subtotal() + this.shipping + this.tax());

  shippingForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    address: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', Validators.required],
    zipCode: ['', Validators.required],
    country: ['USA', Validators.required],
  });

  paymentForm: FormGroup = this.fb.group({
    cardNumber: ['', Validators.required],
    cardName: ['', Validators.required],
    expiry: ['', Validators.required],
    cvv: ['', Validators.required],
  });

  steps = [
    { number: 1, label: 'Shipping' },
    { number: 2, label: 'Payment' },
    { number: 3, label: 'Review' },
  ];

  nextStep() {
    if (this.currentStep() === 1 && this.shippingForm.invalid) {
      this.shippingForm.markAllAsTouched();
      return;
    }
    if (this.currentStep() < 3) this.currentStep.update(v => v + 1);
  }

  prevStep() {
    if (this.currentStep() > 1) this.currentStep.update(v => v - 1);
  }

  setPayment(method: string) { this.selectedPayment.set(method); }

  placeOrder() {
    this.isProcessing.set(true);
    setTimeout(() => {
      this.isProcessing.set(false);
      this.orderPlaced.set(true);
    }, 2000);
  }

  isFieldInvalid(form: FormGroup, field: string): boolean {
    const f = form.get(field);
    return !!(f?.invalid && f?.touched);
  }

}
