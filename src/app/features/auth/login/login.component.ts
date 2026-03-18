// src/app/features/auth/login/login.component.ts
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@/app/core/services/api/auth.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { ToastService } from '@/app/core/services/toast.service';
import { CardComponent } from '@/app/shared/components/Card/card.component';
import { InputComponent } from '@/app/shared/components/Input/input.component';
import { SubmitButtonComponent } from '@/app/shared/components/Button/SubmitButton/SubmitButton.component';
import { FieldErrorComponent } from '@/app/shared/components/FieldError/field-error.component';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: "./login.component.html",
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CardComponent,
    InputComponent,
    SubmitButtonComponent,
    FieldErrorComponent,
  ],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  protected loadingService = inject(LoadingService);

  loginForm: FormGroup;

  constructor() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  onSubmit(): void {
    // Marcar campos como tocados para mostrar erros
    Object.keys(this.loginForm.controls).forEach((key) => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });

    if (this.loginForm.invalid) {
      this.toastService.warning('Por favor, preencha todos os campos');
      return;
    }

    // Loading já será ativado pelo interceptor
    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        this.toastService.success(`Bem-vindo de volta, ${response.user.fullName}! 🎉`);
        localStorage.setItem('user', JSON.stringify(response.user));

        // Delay pequeno para mostrar o toast
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1500);
      },
      error: (error) => {
        console.error('Erro no login:', error);
        
        // ⚠️ NÃO MOSTRAR TOAST AQUI - O INTERCEPTOR JÁ NÃO MOSTRA MAIS

        // Limpar erros anteriores dos campos
        this.loginForm.get('email')?.setErrors(null);
        this.loginForm.get('password')?.setErrors(null);

        // Verificar se o erro tem fieldErrors (ValidationErrorDetails)
        if (error.fieldErrors) {
          const fieldErrors = error.fieldErrors as Record<string, string>;

          // Aplicar erros aos campos do formulário
          if (fieldErrors['email']) {
            this.loginForm.get('email')?.setErrors({ notFound: true });
          }

          if (fieldErrors['password']) {
            this.loginForm.get('password')?.setErrors({ invalid: true });
          }
        }
        // Fallback para erro genérico 401
        else if (error.status === 401) {
          // Se for 401 sem fieldErrors, assume erro genérico em ambos os campos
          this.loginForm.get('email')?.setErrors({ notFound: true });
          this.loginForm.get('password')?.setErrors({ invalid: true });
        }
      },
    });
  }
}