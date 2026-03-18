import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-container',
  standalone: true,
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" [class]="customClass">
      <ng-content></ng-content>
    </div>
  `,
})
export class ContainerComponent {
  @Input() customClass = '';
}
