// src/app/core/interceptors/loading.interceptor.ts
import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);

  // Ignorar requests específicos
  if (req.url.includes('/auth/refresh') || req.url.includes('/progress/users')) {
    return next(req);
  }

  loadingService.show();

  return next(req).pipe(
    finalize(() => {
      // Pequeno delay para evitar flicker em respostas muito rápidas
      setTimeout(() => loadingService.hide(), 100);
    }),
  );
};
