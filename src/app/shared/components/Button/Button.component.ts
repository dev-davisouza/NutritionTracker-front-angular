// src/app/shared/components/Button/Button.component.ts
import { Component, Input, inject, Output, EventEmitter } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '@/app/core/services/theme.service';

type ButtonColor = 'blue' | 'gray' | 'white' | 'green' | 'purple' | 'orange';
type ButtonType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'std-button',
  standalone: true,
  imports: [RouterLink],
  template: `
    <button
      [type]="type"
      [disabled]="disabled"
      [routerLink]="routerLink"
      [class]="getButtonClasses()"
      [class.w-full]="fullWidth"
      [attr.data-theme]="themeService.effectiveTheme()"
      (click)="onClick.emit($event)"
    >
      <ng-content></ng-content>
    </button>
  `,
})
export class StdButtonComponent {
  @Input() routerLink?: string | string[];
  @Input() color: ButtonColor = 'blue';
  @Input() variant: 'solid' | 'outline' = 'solid';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() fullWidth = false;
  @Input() customClasses = '';
  @Input() type: ButtonType = 'button';
  @Input() disabled = false;

  @Output() onClick = new EventEmitter<MouseEvent>();

  themeService = inject(ThemeService);

  private getColorClasses(): string {
    const colorMap = {
      blue: {
        solid:
          'bg-gradient-to-r from-blue-600 to-indigo-700 text-white hover:from-blue-700 hover:to-indigo-800 dark:from-blue-700 dark:to-indigo-800 dark:hover:from-blue-800 dark:hover:to-indigo-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
        outline:
          'bg-white dark:bg-dark-card text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-hover shadow',
      },
      gray: {
        solid:
          'bg-gradient-to-r from-gray-700 to-gray-900 text-white hover:from-gray-800 hover:to-black shadow-xl',
        outline: this.getGrayOutlineClasses(),
      },
      white: {
        solid: 'bg-white text-blue-700 hover:bg-gray-100 shadow-xl',
        outline: 'bg-transparent text-white border border-white hover:bg-white/10',
      },
      green: {
        solid:
          'bg-gradient-to-r from-green-600 to-emerald-700 text-white hover:from-green-700 hover:to-emerald-800 shadow-lg',
        outline:
          'bg-white dark:bg-dark-card text-green-700 dark:text-green-400 border border-green-300 dark:border-green-800 hover:bg-green-50 dark:hover:bg-green-900/30 shadow',
      },
      purple: {
        solid:
          'bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 shadow-lg',
        outline:
          'bg-white dark:bg-dark-card text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-900/30 shadow',
      },
      orange: {
        solid:
          'bg-gradient-to-r from-orange-600 to-orange-700 text-white hover:from-orange-700 hover:to-orange-800 shadow-lg',
        outline:
          'bg-white dark:bg-dark-card text-orange-700 dark:text-orange-400 border border-orange-300 dark:border-orange-800 hover:bg-orange-50 dark:hover:bg-orange-900/30 shadow',
      },
    };

    return colorMap[this.color]?.[this.variant] || colorMap.blue.solid;
  }

  private getGrayOutlineClasses(): string {
    const isDark = this.themeService.effectiveTheme() === 'dark';

    if (isDark) {
      return 'bg-white text-gray-900 border border-gray-400 hover:bg-gray-50 shadow-md';
    } else {
      return 'bg-gradient-to-r from-gray-700 to-gray-900 text-white hover:from-gray-800 hover:to-black shadow-xl';
    }
  }

  private getSizeClasses(): string {
    const sizeMap = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg',
    };
    return sizeMap[this.size];
  }

  getButtonClasses(): string {
    const baseClasses = [
      // Base
      'font-medium rounded-lg inline-block text-center',

      // Cursor
      'cursor-pointer',

      // Transições suaves
      'transition-all duration-300 ease-in-out',

      // Transform no hover
      'transform hover:scale-105 active:scale-95',

      // Estados disabled
      'disabled:transform-none disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',

      // Focus
      'focus:outline-none focus:ring-2 focus:ring-offset-2',

      // Melhorias de texto
      'antialiased',
    ].join(' ');

    const colorClasses = this.getColorClasses();
    const sizeClasses = this.getSizeClasses();

    return `${baseClasses} ${colorClasses} ${sizeClasses} ${this.customClasses}`.trim();
  }
}
