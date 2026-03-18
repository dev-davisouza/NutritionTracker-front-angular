// src/app/features/profile/profile.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '@/app/core/services/api/user.service';
import { AuthService } from '@/app/core/services/api/auth.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { UserDTO } from '@/app/shared/models/user.interface';
import { CardComponent } from '@/app/shared/components/Card/card.component';
import { InputComponent } from '@/app/shared/components/Input/input.component';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { SubmitButtonComponent } from '@/app/shared/components/Button/SubmitButton/SubmitButton.component';
import {
  DailyMacrosCardComponent,
  MacroGoals,
} from '@/app/shared/components/DailyMacrosCard/daily-macros-card.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    InputComponent,
    StdButtonComponent,
    SubmitButtonComponent,
    DailyMacrosCardComponent, // ✅ Importado e pronto pra uso
  ],
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private authService = inject(AuthService);
  private router = inject(Router);
  protected loadingService = inject(LoadingService);
  protected Math = Math;

  user: UserDTO | null = null;
  physicalForm: FormGroup;

  showEmailDialog = false;
  showPasswordDialog = false;

  imc: number | null = null;
  imcCategory = '';
  imcClass = '';

  constructor() {
    this.physicalForm = this.fb.group({
      height: ['', [Validators.min(100), Validators.max(250)]],
      weight: ['', [Validators.min(30), Validators.max(300)]],
      birthDate: [''],
      gender: [''],
      activityLevel: [''],
    });
  }

  ngOnInit(): void {
    this.loadUserData();
  }

  loadUserData(): void {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (!userData.id) return;

    this.userService.getUserById(userData.id).subscribe({
      next: (user) => {
        this.user = user;
        this.physicalForm.patchValue({
          height: user.height,
          weight: user.weight,
          birthDate: user.birthDate,
          gender: user.gender,
          activityLevel: user.activityLevel,
        });
        this.calculateIMC();
      },
      error: (error) => {
        console.error('Erro ao carregar usuário:', error);
      },
    });
  }

  calculateIMC(): void {
    if (this.user?.height && this.user?.weight) {
      const heightInMeters = this.user.height / 100;
      this.imc = Number((this.user.weight / (heightInMeters * heightInMeters)).toFixed(1));

      if (this.imc < 18.5) {
        this.imcCategory = 'Abaixo do peso';
        this.imcClass = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      } else if (this.imc < 25) {
        this.imcCategory = 'Peso normal';
        this.imcClass = 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      } else if (this.imc < 30) {
        this.imcCategory = 'Sobrepeso';
        this.imcClass = 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
      } else {
        this.imcCategory = 'Obesidade';
        this.imcClass = 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      }
    }
  }

  getPhysicalErrorMessage(field: string): string {
    const control = this.physicalForm.get(field);
    if (control?.invalid && control?.touched) {
      if (field === 'height') return 'Altura deve ser entre 100cm e 250cm';
      if (field === 'weight') return 'Peso deve ser entre 30kg e 300kg';
    }
    return '';
  }

  updatePhysicalData(): void {
    if (this.physicalForm.invalid || !this.user?.id) return;

    this.userService.updateUser(this.user.id, this.physicalForm.value).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.physicalForm.markAsPristine();
        this.calculateIMC();

        // ✅ Atualiza o localStorage com os novos dados
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...storedUser, ...updatedUser }));
      },
      error: (error) => {
        console.error('Erro ao atualizar dados:', error);
      },
    });
  }

  /**
   * Converte UserDTO para MacroGoals (para o componente de macros)
   */
  get macroGoals(): MacroGoals {
    if (!this.user) return {};

    return {
      dailyCalorieGoal: this.user.dailyCalorieGoal,
      proteinGoal: this.user.proteinGoal,
      carbGoal: this.user.carbGoal,
      fatGoal: this.user.fatGoal,
    };
  }
}
