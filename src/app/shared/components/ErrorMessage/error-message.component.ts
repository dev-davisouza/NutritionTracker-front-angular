import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-error-message',
  standalone: true,
  template: `
    @if (message) {
      <div class="bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500 p-4 rounded">
        <div class="flex">
          <span class="text-red-400">⚠️</span>
          <p class="ml-3 text-sm text-red-700 dark:text-red-300">{{ message }}</p>
        </div>
      </div>
    }
  `,
})
export class ErrorMessageComponent {
  @Input() message = '';
}
