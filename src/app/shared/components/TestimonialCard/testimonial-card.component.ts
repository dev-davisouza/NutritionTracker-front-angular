import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-testimonial-card',
  standalone: true,
  template: `
    <div class="bg-white dark:bg-dark-card p-8 rounded-2xl shadow-lg relative">
      <div class="absolute -top-4 left-8 text-6xl" [class]="quoteColorClass">"</div>
      <div class="relative z-10">
        <p class="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
          {{ testimonial }}
        </p>
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl"
            [class]="avatarColorClass"
          >
            {{ initial }}
          </div>
          <div>
            <div class="font-semibold text-gray-900 dark:text-white">{{ name }}</div>
            <div class="text-sm text-gray-500 dark:text-gray-400">{{ location }}</div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class TestimonialCardComponent {
  @Input() testimonial = '';
  @Input() name = '';
  @Input() location = '';
  @Input() initial = '';
  @Input() color: 'blue' | 'green' = 'blue';

  get quoteColorClass(): string {
    return this.color === 'blue'
      ? 'text-blue-200 dark:text-blue-900/50'
      : 'text-green-200 dark:text-green-900/50';
  }

  get avatarColorClass(): string {
    return this.color === 'blue'
      ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
      : 'bg-gradient-to-br from-green-500 to-emerald-600';
  }
}
