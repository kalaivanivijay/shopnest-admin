import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements OnInit {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);

  activeTab = signal<string>('profile');
  isSaving = signal<boolean>(false);
  avatarPreview = signal<string | null>(null);

  tabs = [
    { label: 'Profile', value: 'profile', icon: 'bi-person-fill' },
    { label: 'Store', value: 'store', icon: 'bi-shop' },
    { label: 'Security', value: 'security', icon: 'bi-shield-lock-fill' },
    { label: 'Notifications', value: 'notifications', icon: 'bi-bell-fill' }
  ];

  // Profile Form
  profileForm: FormGroup = this.fb.group({
    firstName: ['Admin', Validators.required],
    lastName: ['User', Validators.required],
    email: ['admin@shopnest.com', [Validators.required, Validators.email]],
    phone: ['+1 (555) 000-0000'],
    role: ['Super Admin'],
    bio: ['Managing the ShopNest e-commerce platform.']
  });

  // Store Form
  storeForm: FormGroup = this.fb.group({
    storeName: ['ShopNest', Validators.required],
    storeEmail: ['store@shopnest.com', [Validators.required, Validators.email]],
    storePhone: ['+1 (555) 123-4567'],
    currency: ['USD'],
    timezone: ['America/New_York'],
    address: ['123 Commerce St, New York, NY 10001'],
    taxRate: ['8.5'],
    freeShippingThreshold: ['50']
  });

  // Security Form
  securityForm: FormGroup = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  });

  // Notification toggles
  notifications = signal({
    emailOrders: true,
    emailShipping: true,
    emailMarketing: false,
    pushOrders: true,
    pushInventory: true,
    pushReports: false,
    smsOrders: false,
    smsShipping: false
  });

  ngOnInit(): void {}

  setTab(tab: string): void {
    this.activeTab.set(tab);
  }

  onAvatarChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => this.avatarPreview.set(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.toastService.error('Please fix the errors before saving.');
      return;
    }
    this.isSaving.set(true);
    setTimeout(() => {
      this.toastService.success('Profile updated successfully!');
      this.isSaving.set(false);
    }, 800);
  }

  saveStore(): void {
    if (this.storeForm.invalid) {
      this.storeForm.markAllAsTouched();
      this.toastService.error('Please fix the errors before saving.');
      return;
    }
    this.isSaving.set(true);
    setTimeout(() => {
      this.toastService.success('Store settings saved!');
      this.isSaving.set(false);
    }, 800);
  }

  savePassword(): void {
    if (this.securityForm.invalid) {
      this.securityForm.markAllAsTouched();
      this.toastService.error('Please fill all password fields.');
      return;
    }
    const { newPassword, confirmPassword } = this.securityForm.value;
    if (newPassword !== confirmPassword) {
      this.toastService.error('Passwords do not match!');
      return;
    }
    this.isSaving.set(true);
    setTimeout(() => {
      this.toastService.success('Password changed successfully!');
      this.securityForm.reset();
      this.isSaving.set(false);
    }, 800);
  }

  toggleNotification(key: string): void {
    this.notifications.update(n => ({ ...n, [key]: !(n as any)[key] }));
    this.toastService.info('Notification preference updated.');
  }

  saveNotifications(): void {
    this.isSaving.set(true);
    setTimeout(() => {
      this.toastService.success('Notification settings saved!');
      this.isSaving.set(false);
    }, 600);
  }

  isFieldInvalid(form: FormGroup, field: string): boolean {
    const control = form.get(field);
    return !!(control?.invalid && control?.touched);
  }

  getNotificationValue(key: string): boolean {
    return (this.notifications() as any)[key];
  }
}
