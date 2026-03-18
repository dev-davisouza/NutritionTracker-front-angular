// src/app/features/auth/logout/logout.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '@/app/core/services/api/auth.service';
import { ToastService } from '@/app/core/services/toast.service';

@Component({
  selector: 'app-logout',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      (click)="logout()"
      class="flex items-center gap-1 px-3 py-1.5 rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-hover transition-all group cursor-pointer"
      title="Sair"
    >
      <span class="text-lg group-hover:scale-110 transition-transform">🚪</span>
      <span class="text-sm font-medium hidden sm:inline">Sair</span>
    </button>
  `,
})
export class LogoutComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  logout(): void {
    // Loading será ativado pelo interceptor
    this.authService.logout().subscribe({
      next: () => {
        localStorage.clear();
        this.toastService.success('Logout realizado com sucesso! 👋');

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: (error) => {
        console.error('Erro no logout:', error);
        localStorage.clear();
        this.toastService.warning('Sessão encerrada localmente');

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
    });
  }
}
