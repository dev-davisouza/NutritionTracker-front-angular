import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  template: `
    <div class="mb-4">
      @if (label) {
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {{ label }}
        </label>
      }

      <div class="relative">
        @if (icon) {
          <span
            class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 dark:text-gray-500"
          >
            {{ icon }}
          </span>
        }

        <input
          [type]="type"
          [placeholder]="placeholder"
          [value]="value"
          (input)="onInput($event)"
          (blur)="onTouched()"
          [disabled]="disabled"
          class="w-full"
          [class.pl-10]="icon"
          [class.pl-4]="!icon"
          [class.pr-4]="!hasError"
          [class.pr-10]="hasError"
          [ngClass]="inputClass"
        />

        @if (hasError) {
          <span class="absolute inset-y-0 right-0 pr-3 flex items-center text-red-500"> ⚠️ </span>
        }
      </div>

      @if (errorMessage) {
        <p class="mt-1 text-xs text-red-600 dark:text-red-400">{{ errorMessage }}</p>
      }
    </div>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() type: 'date' | 'text' | 'email' | 'password' | 'number' = 'text';
  @Input() placeholder = '';
  @Input() icon = '';
  @Input() errorMessage = '';
  @Input() disabled = false;
  @Input() inputClass =
    'pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text';

  value: any = '';
  onChange: any = () => {};
  onTouched: any = () => {};

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.value = value;
    this.onChange(value);
  }

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
