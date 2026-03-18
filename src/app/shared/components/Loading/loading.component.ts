// src/app/shared/components/Loading/loading.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '@/app/core/services/loading.service';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loadingService.isLoading()) {
      <div
        class="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
      >
        <div
          class="bg-white dark:bg-dark-card rounded-lg p-6 shadow-xl flex flex-col items-center gap-3"
        >
          <div
            class="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400"
          ></div>
          <p class="text-sm text-gray-600 dark:text-gray-400">Processando...</p>
        </div>
      </div>
    }
  `,
})
export class LoadingComponent {
  protected loadingService = inject(LoadingService);
}
