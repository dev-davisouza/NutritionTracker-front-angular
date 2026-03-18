// src/app/core/services/loading.service.ts
import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private loadingCount = 0;
  public isLoading = signal(false);

  show(): void {
    this.loadingCount++;
    this.isLoading.set(true);
    console.log('[LoadingService] show, count:', this.loadingCount);
  }

  hide(): void {
    if (this.loadingCount > 0) {
      this.loadingCount--;
    }
    this.isLoading.set(this.loadingCount > 0);
    console.log('[LoadingService] hide, count:', this.loadingCount);
  }

  // Força o reset do loading (útil em casos de erro)
  forceHide(): void {
    this.loadingCount = 0;
    this.isLoading.set(false);
    console.log('[LoadingService] forceHide');
  }
}
