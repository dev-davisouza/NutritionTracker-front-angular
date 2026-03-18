// src/app/features/auth/register/register.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@/app/core/services/api/auth.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { ToastService } from '@/app/core/services/toast.service';
import { CardComponent } from '@/app/shared/components/Card/card.component';
import { InputComponent } from '@/app/shared/components/Input/input.component';
import { SubmitButtonComponent } from '@/app/shared/components/Button/SubmitButton/SubmitButton.component';
import { FieldErrorComponent } from '@/app/shared/components/FieldError/field-error.component';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: "./register.component.html",
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    CardComponent,
    InputComponent,
    SubmitButtonComponent,
    FieldErrorComponent,
  ],
  
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  protected loadingService = inject(LoadingService);

  showOptional = false;

  registerForm: FormGroup;

  constructor() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }

    this.registerForm = this.fb.group(
      {
        // Campos obrigatórios
        fullName: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        username: [
          '',
          [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9_]+$/)],
        ],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required],
        gender: ['', Validators.required],
        activityLevel: ['', Validators.required],

        // Campos opcionais
        birthDate: [''],
        height: ['', [Validators.min(100), Validators.max(250)]],
        weight: ['', [Validators.min(20), Validators.max(300)]],

        // Metas diárias (opcionais)
        dailyCalorieGoal: ['', [Validators.min(500), Validators.max(10000)]],
        proteinGoal: ['', [Validators.min(0), Validators.max(1000)]],
        carbGoal: ['', [Validators.min(0), Validators.max(1000)]],
        fatGoal: ['', [Validators.min(0), Validators.max(500)]],

        // Termos
        acceptTerms: [false, Validators.requiredTrue],
      },
      { validators: this.passwordMatchValidator },
    );
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (password?.value !== confirmPassword?.value) {
      confirmPassword?.setErrors({ ...confirmPassword?.errors, passwordMismatch: true });
      return { passwordMismatch: true };
    }

    // Limpar erro se as senhas coincidirem
    if (confirmPassword?.hasError('passwordMismatch')) {
      const errors = { ...confirmPassword.errors };
      delete errors['passwordMismatch'];
      confirmPassword.setErrors(Object.keys(errors).length ? errors : null);
    }

    return null;
  }

  onSubmit(): void {
    // Marcar todos os campos como tocados para mostrar erros
    Object.keys(this.registerForm.controls).forEach((key) => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });

    if (this.registerForm.invalid) {
      // Verificar campos obrigatórios específicos
      const requiredFields = [
        'fullName',
        'email',
        'username',
        'password',
        'gender',
        'activityLevel',
        'acceptTerms',
      ];
      const missingFields = requiredFields.filter((field) => {
        const control = this.registerForm.get(field);
        return control?.invalid && control?.hasError('required');
      });

      if (missingFields.length > 0) {
        const fieldNames: Record<string, string> = {
          fullName: 'Nome completo',
          email: 'Email',
          username: 'Nome de usuário',
          password: 'Senha',
          gender: 'Gênero',
          activityLevel: 'Nível de atividade',
          acceptTerms: 'Aceitação dos termos',
        };

        const missingList = missingFields.map((f) => fieldNames[f] || f).join(', ');
        this.toastService.warning(`Campos obrigatórios: ${missingList}`);
      } else {
        this.toastService.warning('Por favor, corrija os erros no formulário');
      }
      return;
    }

    const {
      confirmPassword,
      acceptTerms,
      dailyCalorieGoal,
      proteinGoal,
      carbGoal,
      fatGoal,
      ...userData
    } = this.registerForm.value;

    // Adicionar metas apenas se foram preenchidas
    const registrationData: any = { ...userData };

    if (dailyCalorieGoal) registrationData.dailyCalorieGoal = Number(dailyCalorieGoal);
    if (proteinGoal) registrationData.proteinGoal = Number(proteinGoal);
    if (carbGoal) registrationData.carbGoal = Number(carbGoal);
    if (fatGoal) registrationData.fatGoal = Number(fatGoal);

    this.authService.register(registrationData).subscribe({
      next: (response) => {
        this.toastService.success('Conta criada com sucesso! Bem-vindo ao Nutrition Tracker 🎉');
        localStorage.setItem('user', JSON.stringify(response.user));

        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1500);
      },
      error: (error) => {
        console.error('Erro no registro:', error);

        // ========== TRATAMENTO DE ERROS ESPECÍFICOS ==========

        // Verificar se o erro tem fieldErrors (ValidationErrorDetails)
        if (error.fieldErrors) {
          const fieldErrors = error.fieldErrors as Record<string, string>;

          // Aplicar erros aos campos do formulário
          Object.keys(fieldErrors).forEach((field) => {
            const control = this.registerForm.get(field);
            if (control) {
              // Adicionar erro personalizado baseado no campo
              if (field === 'email') {
                control.setErrors({ conflict: true });
              } else if (field === 'username') {
                control.setErrors({ conflict: true });
              } else if (field === 'gender') {
                control.setErrors({ required: true });
              } else {
                control.setErrors({ custom: fieldErrors[field] });
              }
            }
          });

          // Mostrar toast com o primeiro erro
          const firstField = Object.keys(fieldErrors)[0];
          this.toastService.error(fieldErrors[firstField]);
        }
        // Tratar erro de conflito (DATA_CONFLICT) - formato antigo da API
        else if (error.error?.errorCode === 'DATA_CONFLICT') {
          if (error.error?.message?.includes('email')) {
            this.registerForm.get('email')?.setErrors({ conflict: true });
          }
          if (error.error?.message?.includes('username')) {
            this.registerForm.get('username')?.setErrors({ conflict: true });
          }
          this.toastService.error('Email ou nome de usuário já está em uso');
        }
        // Tratar erro de gender vazio (MALFORMED_JSON)
        else if (
          error.error?.errorCode === 'MALFORMED_JSON' &&
          error.error?.message?.includes('Gender')
        ) {
          this.registerForm.get('gender')?.setErrors({ required: true });
          this.toastService.error('Por favor, selecione uma opção de gênero');
        } else {
          this.toastService.error('Erro ao criar conta. Tente novamente.');
        }
      },
    });
  }
}