import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-feature-card',
  standalone: true,
  template: `
    <div class="text-center group">
      <div
        class="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4 group-hover:scale-110 transition-transform"
        [class]="bgColorClass"
      >
        {{ icon }}
      </div>
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">{{ title }}</h3>
      <p class="text-gray-600 dark:text-gray-400">{{ description }}</p>
    </div>
  `,
})
export class FeatureCardComponent {
  @Input() icon = '';
  @Input() title = '';
  @Input() description = '';
  @Input() color: 'blue' | 'purple' | 'green' | 'orange' = 'blue';

  get bgColorClass(): string {
    const colorMap = {
      blue: 'bg-blue-100 dark:bg-blue-900/30',
      purple: 'bg-purple-100 dark:bg-purple-900/30',
      green: 'bg-green-100 dark:bg-green-900/30',
      orange: 'bg-orange-100 dark:bg-orange-900/30',
    };
    return colorMap[this.color];
  }
}
