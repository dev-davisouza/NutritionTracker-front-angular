import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-flag',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (showFlag) {
      <span
        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium select-none"
        [class]="flagClass"
        [attr.title]="tooltip"
      >
        <span class="text-xs">👑</span>
        @if (showLabel) {
          <span>Admin</span>
        }
      </span>
    }
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }

      /* Garantir que o cursor seja sempre o padrão */
      span {
        cursor: help !important;
      }
    `,
  ],
})
export class AdminFlagComponent {
  @Input() showFlag = false;
  @Input() showLabel = false;
  @Input() tooltip = 'Criado pelo administrador';
  @Input() flagClass = 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
}
