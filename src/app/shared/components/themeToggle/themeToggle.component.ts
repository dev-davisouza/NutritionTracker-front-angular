import { Component, inject } from '@angular/core';
import { ThemeService } from '@/app/core/services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  template: `
    <button
      (click)="toggleTheme()"
      class="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-hover transition cursor-pointer"
      [attr.aria-label]="'Toggle theme, current: ' + themeService.currentTheme()"
    >
      <!-- Ícone Light -->
      @if (themeService.effectiveTheme() === 'light') {
        <svg class="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
            clip-rule="evenodd"
          />
        </svg>
      }

      <!-- Ícone Dark -->
      @if (themeService.effectiveTheme() === 'dark') {
        <svg class="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
      }

      <!-- Indicador de preferência do sistema -->
      @if (themeService.currentTheme() === 'system') {
        <span class="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></span>
      }
    </button>

    <!-- Dropdown para seleção explícita (opcional) -->
    <div class="relative inline-block">
      <button
        (click)="showMenu = !showMenu"
        class="ml-1 p-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer"
      >
        ▼
      </button>

      @if (showMenu) {
        <div
          class="absolute right-0 mt-2 w-32 bg-white dark:bg-dark-card rounded-lg shadow-lg border border-gray-200 dark:border-dark-border z-50"
        >
          <button
            (click)="setTheme('light')"
            class="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-dark-hover first:rounded-t-lg cursor-pointer"
            [class.font-bold]="themeService.currentTheme() === 'light'"
          >
            ☀️ Light
          </button>
          <button
            (click)="setTheme('dark')"
            class="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-dark-hover cursor-pointer"
            [class.font-bold]="themeService.currentTheme() === 'dark'"
          >
            🌙 Dark
          </button>
          <button
            (click)="setTheme('system')"
            class="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-dark-hover last:rounded-b-lg cursor-pointer"
            [class.font-bold]="themeService.currentTheme() === 'system'"
          >
            💻 Sistema
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
      }
    `,
  ],
})
export class ThemeToggleComponent {
  protected themeService = inject(ThemeService);
  protected showMenu = false;

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  setTheme(theme: 'light' | 'dark' | 'system'): void {
    this.themeService.setTheme(theme);
    this.showMenu = false;
  }
}
