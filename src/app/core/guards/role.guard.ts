import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@/app/core/services/api/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data['expectedRole'];
  const token = authService.getToken();

  if (!token) {
    router.navigate(['/login']);
    return false;
  }

  try {
    // Decodifica o token JWT para pegar a role
    const payload = JSON.parse(atob(token.split('.')[1]));
    const userRole = payload.role || 'USER';

    if (userRole === expectedRole || userRole === 'ADMIN') {
      return true;
    }

    router.navigate(['/dashboard']);
    return false;
  } catch {
    router.navigate(['/login']);
    return false;
  }
};
