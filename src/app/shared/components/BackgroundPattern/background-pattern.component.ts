import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-background-pattern',
  standalone: true,
  template: `
    <div class="absolute inset-0 opacity-5 dark:opacity-10">
      <svg class="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <pattern [id]="patternId" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" stroke-width="0.5" />
          </pattern>
        </defs>
        <rect
          width="100"
          height="100"
          [attr.fill]="'url(#' + patternId + ')'"
          [class.text-blue-900]="color === 'blue'"
          [class.text-gray-900]="color === 'gray'"
          class="dark:text-white"
        />
      </svg>
    </div>
  `,
})
export class BackgroundPatternComponent {
  @Input() color: 'blue' | 'gray' = 'blue';
  @Input() patternId: string = 'grid-pattern';
}
