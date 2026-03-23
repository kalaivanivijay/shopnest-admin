import { Injectable ,signal } from '@angular/core';


export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration: number;
}



@Injectable({
  providedIn: 'root',
})
export class ToastService {
    private toastsSignal = signal<Toast[]>([]);
  toasts = this.toastsSignal.asReadonly();
  private counter = 0;

  show(message: string, type: Toast['type'] = 'info', duration: number = 3000): void {
    const toast: Toast = { id: ++this.counter, message, type, duration };
    this.toastsSignal.update(toasts => [...toasts, toast]);
    setTimeout(() => this.remove(toast.id), duration);
  }

  success(message: string): void { this.show(message, 'success'); }
  error(message: string): void { this.show(message, 'error'); }
  warning(message: string): void { this.show(message, 'warning'); }
  info(message: string): void { this.show(message, 'info'); }

  remove(id: number): void {
    this.toastsSignal.update(toasts => toasts.filter(t => t.id !== id));
  }
  
}
