// src/app/shared/components/Toast/toast.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '@/app/core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      @for (toast of toastService.getToasts()(); track toast.id) {
        <div
          class="min-w-[300px] max-w-[400px] rounded-lg shadow-lg p-4 animate-slide-in cursor-pointer"
          [class]="getToastClass(toast.type)"
          (click)="toastService.remove(toast.id)"
        >
          <div class="flex items-start gap-3">
            <span class="text-xl">{{ getToastIcon(toast.type) }}</span>
            <p class="flex-1 text-sm font-medium">{{ toast.message }}</p>
            <button
              class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              (click)="$event.stopPropagation(); toastService.remove(toast.id)"
            >
              ✕
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      @keyframes slideIn {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      .animate-slide-in {
        animation: slideIn 0.3s ease-out;
      }
    `,
  ],
})
export class ToastComponent {
  protected toastService = inject(ToastService);

  getToastClass(type: string): string {
    const classes = {
      success: 'bg-green-50 dark:bg-green-900/30 border-l-4 border-green-500',
      error: 'bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500',
      info: 'bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-500',
      warning: 'bg-yellow-50 dark:bg-yellow-900/30 border-l-4 border-yellow-500',
    };
    return classes[type as keyof typeof classes] || classes.info;
  }

  getToastIcon(type: string): string {
    const icons = {
      success: '✅',
      error: '❌',
      info: 'ℹ️',
      warning: '⚠️',
    };
    return icons[type as keyof typeof icons] || 'ℹ️';
  }
}
