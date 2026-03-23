import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  imports: [CommonModule],
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.scss',
})
export class ToastContainer {
  toastService = inject(ToastService);

  getToastClass(type: string): string {
    const classes: { [key: string]: string } = {
      'success': 'bg-success text-white',
      'error': 'bg-danger text-white',
      'warning': 'bg-warning text-dark',
      'info': 'bg-info text-white'
    };
    return classes[type] || 'bg-secondary text-white';
  }

  getToastIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'success': 'bi bi-check-circle-fill',
      'error': 'bi bi-x-circle-fill',
      'warning': 'bi bi-exclamation-triangle-fill',
      'info': 'bi bi-info-circle-fill'
    };
    return icons[type] || 'bi bi-bell-fill';
  }

}
