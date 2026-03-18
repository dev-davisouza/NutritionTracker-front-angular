import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stat-item',
  standalone: true,
  template: `
    <div>
      <div class="text-2xl font-bold" [class]="colorClass">{{ value }}</div>
      <div class="text-sm text-gray-500 dark:text-gray-400">{{ label }}</div>
    </div>
  `,
})
export class StatItemComponent {
  @Input() value = '';
  @Input() label = '';
  @Input() color: 'blue' | 'green' | 'purple' = 'blue';

  get colorClass(): string {
    const colorMap = {
      blue: 'text-blue-600 dark:text-blue-400',
      green: 'text-green-600 dark:text-green-400',
      purple: 'text-purple-600 dark:text-purple-400',
    };
    return colorMap[this.color];
  }
}
