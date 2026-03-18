// src/app/features/progress/log-form/log-form.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProgressService } from '@/app/core/services/api/progress.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { CardComponent } from '@/app/shared/components/Card/card.component';
import { InputComponent } from '@/app/shared/components/Input/input.component';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { SubmitButtonComponent } from '@/app/shared/components/Button/SubmitButton/SubmitButton.component';

@Component({
  selector: 'app-log-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    CardComponent,
    InputComponent,
    StdButtonComponent,
    SubmitButtonComponent,
  ],
  template: `
    <div class="min-h-screen bg-light-bg dark:bg-dark-bg transition-colors">
      <!-- Header -->
      <div class="bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div class="flex items-center gap-4">
            <a
              routerLink="/progress"
              class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              ← Voltar
            </a>
            <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
              {{ isEditing ? 'Editar' : 'Novo' }} Registro de Peso
            </h1>
          </div>
        </div>
      </div>

      <!-- Conteúdo -->
      <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <app-card [showHeader]="false">
          <form [formGroup]="logForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <!-- Data -->
            <app-input
              formControlName="logDate"
              type="date"
              label="Data"
              icon="📅"
              [errorMessage]="getErrorMessage('logDate')"
            />

            <!-- Peso -->
            <app-input
              formControlName="weight"
              type="number"
              label="Peso (kg)"
              placeholder="75.5"
              icon="⚖️"
              [errorMessage]="getErrorMessage('weight')"
            />

            <!-- Água (opcional) -->
            <app-input
              formControlName="waterIntake"
              type="number"
              label="Água (ml) - opcional"
              placeholder="2000"
              icon="💧"
            />

            <!-- Observações (opcional) -->
            <app-input
              formControlName="notes"
              type="text"
              label="Observações (opcional)"
              placeholder="Como foi seu dia..."
              icon="📝"
            />

            <!-- Botões de ação -->
            <div class="flex gap-3 pt-4">
              <form-submit-btn
                [disabled]="logForm.invalid || loadingService.isLoading()"
                [fullWidth]="false"
              >
                {{ isEditing ? 'Atualizar' : 'Salvar' }}
              </form-submit-btn>

              <std-button routerLink="/progress" color="gray" variant="outline">
                Cancelar
              </std-button>
            </div>
          </form>
        </app-card>
      </div>
    </div>
  `,
})
export class LogFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private progressService = inject(ProgressService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected loadingService = inject(LoadingService);

  logForm: FormGroup;
  isEditing = false;
  logId?: number;

  constructor() {
    const today = new Date().toISOString().split('T')[0];

    this.logForm = this.fb.group({
      logDate: [today, Validators.required],
      weight: ['', [Validators.required, Validators.min(20), Validators.max(300)]],
      waterIntake: ['', [Validators.min(0), Validators.max(10000)]],
      notes: [''],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing = true;
      this.logId = +id;
      this.loadLog();
    }
  }

  loadLog(): void {
    if (!this.logId) return;

    this.progressService.getDailyLogById(this.logId).subscribe({
      next: (log) => {
        this.logForm.patchValue({
          logDate: log.logDate,
          weight: log.weight,
          waterIntake: log.waterIntake,
          notes: log.notes,
        });
      },
      error: (error) => {
        console.error('Erro ao carregar registro:', error);
        this.router.navigate(['/progress']);
      },
    });
  }

  getErrorMessage(field: string): string {
    const control = this.logForm.get(field);
    if (control?.invalid && control?.touched) {
      if (field === 'logDate') return 'Data é obrigatória';
      if (field === 'weight') return 'Peso deve ser entre 20kg e 300kg';
    }
    return '';
  }

  onSubmit(): void {
    if (this.logForm.invalid) return;

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) return;

    if (this.isEditing && this.logId) {
      this.progressService.updateDailyLog(this.logId, this.logForm.value).subscribe({
        next: () => {
          this.router.navigate(['/progress']);
        },
        error: (error) => {
          console.error('Erro ao atualizar registro:', error);
        },
      });
    } else {
      this.progressService
        .createDailyLog(user.id, this.logForm.value.logDate, this.logForm.value.weight)
        .subscribe({
          next: () => {
            this.router.navigate(['/progress']);
          },
          error: (error) => {
            console.error('Erro ao criar registro:', error);
          },
        });
    }
  }
}
