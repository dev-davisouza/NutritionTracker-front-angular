// src/app/shared/components/Modal/modal.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm transition-opacity duration-300 cursor-pointer"
          (click)="onClose.emit()"
        ></div>

        <!-- Modal Content - com animação de entrada -->
        <div
          class="relative bg-white dark:bg-dark-card rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300 ease-out scale-95 hover:scale-100 animate-modal-in"
        >
          <!-- Header -->
          @if (showHeader) {
            <div class="px-6 py-4 border-b border-gray-200 dark:border-dark-border">
              <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
                {{ title }}
              </h3>
            </div>
          }

          <!-- Body -->
          <div class="p-6">
            <ng-content></ng-content>
          </div>

          <!-- Footer com ações -->
          @if (showFooter) {
            <div
              class="px-6 py-4 border-t border-gray-200 dark:border-dark-border flex justify-end gap-3"
            >
              <button
                (click)="onClose.emit()"
                class="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-hover rounded-lg transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
              >
                {{ cancelText }}
              </button>
              <button
                (click)="onConfirm.emit()"
                class="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
              >
                {{ confirmText }}
              </button>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [
    `
      @keyframes modalIn {
        from {
          opacity: 0;
          transform: scale(0.95) translateY(-10px);
        }
        to {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
      }

      .animate-modal-in {
        animation: modalIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
    `,
  ],
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = 'Atenção';
  @Input() showHeader = true;
  @Input() showFooter = true;
  @Input() confirmText = 'Confirmar';
  @Input() cancelText = 'Cancelar';

  @Output() onClose = new EventEmitter<void>();
  @Output() onConfirm = new EventEmitter<void>();
}
