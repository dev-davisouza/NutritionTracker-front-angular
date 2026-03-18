// src/app/shared/components/FieldError/field-error.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-field-error',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (shouldShowError()) {
      <div class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
        <span>⚠️</span>
        <span>{{ getErrorMessage() }}</span>
      </div>
    }
  `,
})
export class FieldErrorComponent {
  @Input() control: AbstractControl | null = null;
  @Input() fieldName = 'Este campo';
  @Input() customMessages: Record<string, string> = {};

  private defaultMessages: Record<string, string> = {
    required: 'é obrigatório',
    email: 'deve ser um email válido',
    minlength: 'é muito curto',
    maxlength: 'é muito longo',
    pattern: 'está em formato inválido',
    min: 'valor mínimo não atingido',
    max: 'valor máximo excedido',
    passwordMismatch: 'as senhas não coincidem',
    conflict: 'já está em uso',
    // ========== NOVOS TIPOS DE ERRO ==========
    notFound: 'não encontrado',
    invalid: 'inválido',
    // ========== FIM DOS NOVOS TIPOS ==========
  };

  shouldShowError(): boolean {
    return !!(this.control && this.control.invalid && (this.control.dirty || this.control.touched));
  }

  getErrorMessage(): string {
    if (!this.control || !this.control.errors) return '';

    const firstError = Object.keys(this.control.errors)[0];
    const errorValue = this.control.errors[firstError];

    // Usar mensagem personalizada se existir
    if (this.customMessages[firstError]) {
      return this.customMessages[firstError];
    }

    // Mensagem padrão
    const defaultMsg = this.defaultMessages[firstError] || 'é inválido';
    return `${this.fieldName} ${defaultMsg}`;
  }
}