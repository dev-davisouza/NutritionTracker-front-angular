// src/app/shared/components/Button/SubmitButton/SubmitButton.component.ts
import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'form-submit-btn',
  standalone: true,
  imports: [NgClass],
  template: `
    <button
      type="submit"
      [disabled]="disabled"
      [class.w-full]="fullWidth"
      [class.opacity-50]="disabled"
      [class.cursor-not-allowed]="disabled"
      class="bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-800 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-800 dark:hover:from-blue-800 dark:hover:to-indigo-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 ease-in-out transform hover:scale-105 disabled:transform-none inline-block text-center cursor-pointer"
      [ngClass]="sizeClasses"
    >
      <ng-content></ng-content>
    </button>
  `,
})
export class SubmitButtonComponent {
  @Input() disabled = false;
  @Input() fullWidth = true;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';

  get sizeClasses(): string {
    const sizeMap = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg',
    };
    return sizeMap[this.size];
  }
}
