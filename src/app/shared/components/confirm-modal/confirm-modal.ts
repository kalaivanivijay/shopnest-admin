import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  imports: [CommonModule],
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.scss',
})
export class ConfirmModal {
  @Input() isVisible: boolean = false;
  @Input() title: string = 'Are you sure?';
  @Input() message: string = 'This action cannot be undone.';
  @Input() confirmText: string = 'Confirm';
  @Input() cancelText: string = 'Cancel';
  @Input() type: 'danger' | 'warning' | 'info' = 'danger';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void { this.confirmed.emit(); }
  onCancel(): void { this.cancelled.emit(); }

  getIconClass(): string { return this.type; }
  getIcon(): string {
    const icons: { [key: string]: string } = {
      'danger': 'bi bi-trash3',
      'warning': 'bi bi-exclamation-triangle',
      'info': 'bi bi-info-circle'
    };
    return icons[this.type];
  }
  getConfirmBtnClass(): string {
    const classes: { [key: string]: string } = {
      'danger': 'btn-danger',
      'warning': 'btn-warning',
      'info': 'btn-primary'
    };
    return classes[this.type];
  }

}
