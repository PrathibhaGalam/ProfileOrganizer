import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Toast {
  id: number;
  message: string;
  type: 'info' | 'error' | 'success';
  exiting?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private toastIdCounter = 0;
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  toasts$ = this.toastsSubject.asObservable();

  showToast(message: string, type: 'info' | 'error' | 'success' = 'info', duration = 3500) {
    const id = ++this.toastIdCounter;
    const toast: Toast = { id, message, type };

    const currentToasts = this.toastsSubject.value;
    this.toastsSubject.next([...currentToasts, toast]);

    setTimeout(() => {
      const updated = this.toastsSubject.value.map((t) =>
        t.id === id ? { ...t, exiting: true } : t
      );
      this.toastsSubject.next(updated);

      setTimeout(() => {
        const filtered = this.toastsSubject.value.filter((t) => t.id !== id);
        this.toastsSubject.next(filtered);
      }, 320);
    }, duration);
  }
}
