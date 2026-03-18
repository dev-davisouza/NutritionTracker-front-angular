import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-card',
  standalone: true,
  template: `
    <div class="bg-white dark:bg-dark-card rounded-2xl shadow-xl overflow-hidden">
      <!-- Header opcional com gradiente -->
      @if (showHeader) {
        <div class="px-8 py-6" [class]="headerClass">
          <ng-content select="[card-header]"></ng-content>
        </div>
      }

      <!-- Body -->
      <div class="px-8 py-8">
        <ng-content></ng-content>
      </div>
    </div>
  `,
})
export class CardComponent {
  @Input() showHeader = true;
  @Input() headerClass =
    'bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-800 dark:to-indigo-900';
}
