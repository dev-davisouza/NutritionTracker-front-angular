// src/app/features/progress/goal-form/goal-form.component.ts
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProgressService } from '@/app/core/services/api/progress.service';
import { AuthService } from '@/app/core/services/api/auth.service';
import { UserService } from '@/app/core/services/api/user.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { Goal } from '@/app/shared/models/progress.interface';
import { CardComponent } from '@/app/shared/components/Card/card.component';
import { InputComponent } from '@/app/shared/components/Input/input.component';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { SubmitButtonComponent } from '@/app/shared/components/Button/SubmitButton/SubmitButton.component';
import { ToastService } from '@/app/core/services/toast.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-goal-form',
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
              {{ isEditing ? 'Editar' : 'Nova' }} Meta
            </h1>
          </div>
        </div>
      </div>

      <!-- Conteúdo -->
      <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <app-card [showHeader]="false">
          <!-- Loading state -->
          @if (isLoadingUserData) {
            <div class="flex justify-center items-center py-12">
              <div
                class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"
              ></div>
              <span class="ml-3 text-gray-600 dark:text-gray-400">Carregando dados...</span>
            </div>
          } @else {
            <form [formGroup]="goalForm" (ngSubmit)="onSubmit()" class="space-y-6">
              <!-- Tipo de Meta -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tipo de Meta
                </label>
                <select
                  formControlName="type"
                  (change)="onTypeChange()"
                  class="w-full rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card text-gray-900 dark:text-white px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="WEIGHT_LOSS">⬇️ Perda de Peso</option>
                  <option value="WEIGHT_GAIN">⬆️ Ganho de Peso</option>
                  <option value="MAINTENANCE">⚖️ Manutenção</option>
                  <option value="MUSCLE_GAIN">💪 Ganho Muscular</option>
                  <option value="BODY_RECOMP">🔄 Recomposição Corporal</option>
                </select>
              </div>

              <!-- Peso Inicial (carregado do usuário) -->
              <div class="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-4">
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  <span class="font-semibold">ℹ️ Peso atual:</span>
                  {{ currentWeight !== null ? currentWeight + ' kg' : 'Não cadastrado' }}
                </p>
                @if (currentWeight === null) {
                  <p class="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                    ⚠️ Cadastre seu peso no perfil antes de criar uma meta.
                  </p>
                } @else {
                  <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Este será usado como peso inicial da sua meta.
                  </p>
                }
              </div>

              <!-- Peso Inicial (readonly) -->
              <app-input
                formControlName="startingWeight"
                type="number"
                label="Peso Inicial (kg)"
                placeholder="80.0"
                icon="⚖️"
                [errorMessage]="getErrorMessage('startingWeight')"
              />
              <!-- [disabled]="true" -->

              <!-- Peso Alvo -->
              <app-input
                formControlName="targetWeight"
                type="number"
                label="Peso Alvo (kg)"
                placeholder="70.0"
                icon="🎯"
                [errorMessage]="getErrorMessage('targetWeight')"
              />

              <!-- Data Inicial -->
              <app-input
                formControlName="startDate"
                type="date"
                label="Data de Início"
                icon="📅"
                [errorMessage]="getErrorMessage('startDate')"
              />

              <!-- Meta Semanal -->
              <app-input
                formControlName="weeklyLossGoal"
                type="number"
                label="Meta Semanal (kg)"
                [placeholder]="weeklyLossGoalPlaceholder"
                icon="📊"
                step="0.1"
                [errorMessage]="getErrorMessage('weeklyLossGoal')"
              />
              <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {{ weeklyLossGoalHint }}
              </p>

              <!-- Observações -->
              <app-input
                formControlName="notes"
                type="text"
                label="Observações (opcional)"
                placeholder="Ex: Quero perder peso de forma saudável..."
                icon="📝"
              />

              <!-- Preview da Meta -->
              @if (goalForm.valid && goalForm.value.startingWeight && goalForm.value.targetWeight) {
                <div class="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <h4 class="font-medium text-gray-900 dark:text-white mb-2">Resumo da Meta</h4>
                  <div class="space-y-1 text-sm">
                    <p class="text-gray-600 dark:text-gray-400">
                      Você precisa {{ getGoalAction() }}
                      <span class="font-semibold text-gray-900 dark:text-white">
                        {{
                          Math.abs(
                            goalForm.value.targetWeight - goalForm.value.startingWeight
                          ).toFixed(1)
                        }}
                        kg
                      </span>
                    </p>
                    @if (goalForm.value.weeklyLossGoal) {
                      <p class="text-gray-600 dark:text-gray-400">
                        Meta semanal:
                        <span class="font-semibold text-gray-900 dark:text-white">
                          {{ formatWeeklyLossGoal() }} kg/semana
                        </span>
                      </p>
                      <p class="text-xs text-gray-500 dark:text-gray-500">
                        {{ getWeeklyLossGoalDescription() }}
                      </p>
                    }
                  </div>
                </div>
              }

              <!-- Botões de ação -->
              <div class="flex gap-3 pt-4 items-center">
                <!-- Botão de submit -->
                <form-submit-btn
                  [disabled]="
                    goalForm.invalid ||
                    loadingService.isLoading() ||
                    currentWeight === null ||
                    isLoadingUserData
                  "
                  [fullWidth]="false"
                  size="md"
                >
                  {{ isEditing ? 'Atualizar' : 'Salvar' }}
                </form-submit-btn>

                <!-- Botão de cancelar -->
                <std-button routerLink="/progress" color="gray" variant="outline" size="md">
                  Cancelar
                </std-button>
              </div>

              <!-- Link para cadastrar peso se não tiver -->
              @if (currentWeight === null && !isEditing && !isLoadingUserData) {
                <div class="mt-4 text-center">
                  <p class="text-sm text-gray-500 dark:text-gray-400">
                    Primeiro, cadastre seu peso no
                    <a
                      routerLink="/profile"
                      class="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      perfil
                    </a>
                  </p>
                </div>
              }
            </form>
          }
        </app-card>
      </div>
    </div>
  `,
})
export class GoalFormComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private progressService = inject(ProgressService);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastService = inject(ToastService);
  protected loadingService = inject(LoadingService);
  protected Math = Math;

  goalForm: FormGroup;
  isEditing = false;
  goalId?: number;

  currentWeight: number | null = null;
  isLoadingUserData = true; // ✅ FLAG PARA CONTROLAR LOADING

  constructor() {
    const today = new Date().toISOString().split('T')[0];

    this.goalForm = this.fb.group({
      type: ['WEIGHT_LOSS', Validators.required],
      startingWeight: [
        { value: '', disabled: true },
        [Validators.required, Validators.min(20), Validators.max(300)],
      ],
      targetWeight: ['', [Validators.required, Validators.min(20), Validators.max(300)]],
      startDate: [today, Validators.required],
      weeklyLossGoal: ['-0.5', [Validators.required]],
      notes: [''],
    });
  }

  ngOnInit(): void {
    // ✅ CARREGA DO LOCALSTORAGE PRIMEIRO (INSTANTÂNEO)
    this.loadUserFromLocalStorage();

    // ✅ DEPOIS FAZ A CHAMADA API PARA ATUALIZAR (SE NECESSÁRIO)
    this.loadUserFromApi();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing = true;
      this.goalId = +id;
      this.loadGoal();
    }
  }

  /**
   * ✅ CARREGA DADOS DO LOCALSTORAGE INSTANTANEAMENTE
   */
  private loadUserFromLocalStorage(): void {
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');

      if (userData && userData.weight) {
        this.currentWeight = userData.weight;

        if (!this.isEditing) {
          this.goalForm.patchValue({
            startingWeight: this.currentWeight,
          });
        }
      }
    } catch (error) {
      console.error('Erro ao ler localStorage:', error);
      this.currentWeight = null;
    }
  }

  /**
   * CARREGA DADOS ATUALIZADOS DA API (COM LOADING)
   */
  private loadUserFromApi(): void {
    this.isLoadingUserData = true;

    const userData = JSON.parse(localStorage.getItem('user') || '{}');

    if (!userData.id) {
      this.isLoadingUserData = false;
      this.cdr.markForCheck();
      return;
    }

    this.userService
      .getUserById(userData.id)
      .pipe(
        finalize(() => {
          this.isLoadingUserData = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (user) => {
          console.log('📦 Dados da API:', user);

          // ✅ Atualiza o peso com o valor mais recente da API
          this.currentWeight = user.weight ?? null;

          // ✅ Atualiza o localStorage com os dados mais recentes
          const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
          localStorage.setItem('user', JSON.stringify({ ...storedUser, ...user }));

          // ✅ Se for criação, atualiza o peso inicial
          if (!this.isEditing && this.currentWeight !== null) {
            this.goalForm.patchValue({
              startingWeight: this.currentWeight,
            });
          }

          console.log('✅ Peso carregado da API:', this.currentWeight);
        },
        error: (error) => {
          console.error('❌ Erro ao carregar usuário:', error);

          // ✅ GARANTE QUE O LOADING É DESLIGADO MESMO EM CASO DE ERRO
          this.isLoadingUserData = false;

          // ✅ Não mostra toast para 404 (se a API não encontrar)
          if (error.status !== 404) {
            this.toastService.error('Erro ao carregar dados do usuário');
          }
        },
      });
  }

  onTypeChange(): void {
    const type = this.goalForm.get('type')?.value;
    const currentGoal = this.goalForm.get('weeklyLossGoal')?.value;
    let newGoal = currentGoal;

    switch (type) {
      case 'WEIGHT_LOSS':
        if (currentGoal > 0) newGoal = -Math.abs(currentGoal);
        else if (currentGoal === 0) newGoal = -0.5;
        break;
      case 'WEIGHT_GAIN':
      case 'MUSCLE_GAIN':
        if (currentGoal < 0) newGoal = Math.abs(currentGoal);
        else if (currentGoal === 0) newGoal = 0.25;
        break;
      case 'MAINTENANCE':
      case 'BODY_RECOMP':
        newGoal = 0;
        break;
    }

    this.goalForm.patchValue({ weeklyLossGoal: newGoal });
  }

  get weeklyLossGoalPlaceholder(): string {
    const type = this.goalForm.get('type')?.value;
    switch (type) {
      case 'WEIGHT_LOSS':
        return '-0.5';
      case 'WEIGHT_GAIN':
      case 'MUSCLE_GAIN':
        return '0.25';
      case 'MAINTENANCE':
      case 'BODY_RECOMP':
        return '0.0';
      default:
        return '-0.5';
    }
  }

  get weeklyLossGoalHint(): string {
    const type = this.goalForm.get('type')?.value;
    switch (type) {
      case 'WEIGHT_LOSS':
        return 'Use valores negativos para perda de peso (ex: -0.5)';
      case 'WEIGHT_GAIN':
      case 'MUSCLE_GAIN':
        return 'Use valores positivos para ganho de peso (ex: 0.25)';
      case 'MAINTENANCE':
      case 'BODY_RECOMP':
        return 'Use 0.0 para manutenção';
      default:
        return '';
    }
  }

  formatWeeklyLossGoal(): string {
    const value = this.goalForm.get('weeklyLossGoal')?.value;
    const type = this.goalForm.get('type')?.value;

    if (!value) return '0.0';
    const absValue = Math.abs(value).toFixed(1);

    switch (type) {
      case 'WEIGHT_LOSS':
        return `-${absValue}`;
      case 'WEIGHT_GAIN':
      case 'MUSCLE_GAIN':
        return `+${absValue}`;
      default:
        return '0.0';
    }
  }

  getWeeklyLossGoalDescription(): string {
    const value = this.goalForm.get('weeklyLossGoal')?.value;
    const type = this.goalForm.get('type')?.value;

    if (!value) return '';
    const absValue = Math.abs(value).toFixed(1);

    switch (type) {
      case 'WEIGHT_LOSS':
        return `Perda de ${absValue}kg por semana`;
      case 'WEIGHT_GAIN':
      case 'MUSCLE_GAIN':
        return `Ganho de ${absValue}kg por semana`;
      case 'MAINTENANCE':
      case 'BODY_RECOMP':
        return `Manutenção do peso`;
      default:
        return '';
    }
  }

  loadGoal(): void {
    if (!this.goalId) return;

    this.progressService.getGoalById(this.goalId).subscribe({
      next: (goal) => {
        this.goalForm.patchValue({
          type: goal.type,
          startingWeight: goal.startingWeight,
          targetWeight: goal.targetWeight,
          startDate: goal.startDate,
          weeklyLossGoal: goal.weeklyLossGoal,
          notes: goal.notes,
        });
      },
      error: (error) => {
        console.error('❌ Erro ao carregar meta:', error);
        this.toastService.error('Erro ao carregar meta');
        this.router.navigate(['/progress']);
      },
    });
  }

  getErrorMessage(field: string): string {
    const control = this.goalForm.get(field);
    if (control?.invalid && control?.touched) {
      if (field === 'startingWeight') return 'Peso inicial é obrigatório';
      if (field === 'targetWeight') return 'Peso alvo é obrigatório (20-300kg)';
      if (field === 'startDate') return 'Data de início é obrigatória';
      if (field === 'weeklyLossGoal') return 'Meta semanal é obrigatória';
    }
    return '';
  }

  getGoalAction(): string {
    const start = this.goalForm.value.startingWeight;
    const target = this.goalForm.value.targetWeight;
    const diff = target - start;

    if (diff < 0) return 'perder';
    if (diff > 0) return 'ganhar';
    return 'manter';
  }

  onSubmit(): void {
    if (this.goalForm.invalid) {
      this.toastService.warning('Preencha todos os campos obrigatórios');
      return;
    }

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) {
      this.toastService.error('Usuário não autenticado');
      return;
    }

    // ✅ Verifica se tem peso cadastrado (apenas para criação)
    if (!this.isEditing && this.currentWeight === null) {
      this.toastService.error('Cadastre seu peso no perfil antes de criar uma meta');
      return;
    }

    const goalData = this.goalForm.getRawValue();

    if (this.isEditing) {
      this.updateGoal(goalData);
    } else {
      this.checkAndCreateGoal(user.id, goalData);
    }
  }

  private checkAndCreateGoal(userId: number, goalData: any): void {
    this.progressService.getActiveGoalByUserId(userId).subscribe({
      next: (existingGoal) => {
        this.toastService.warning(
          'Você já possui uma meta ativa. Edite a existente ou desative-a primeiro.',
          8000,
        );
        this.router.navigate(['/progress']);
      },
      error: (error) => {
        if (error.status === 404) {
          this.createGoal(userId, goalData);
        } else {
          console.error('❌ Erro ao verificar meta existente:', error);
          this.toastService.error('Erro ao verificar meta. Tente novamente.');
        }
      },
    });
  }

  private createGoal(userId: number, goalData: any): void {
    this.progressService.createGoal(userId, goalData).subscribe({
      next: () => {
        this.toastService.success('✨ Meta criada com sucesso! 🎯');
        setTimeout(() => {
          this.router.navigate(['/progress']);
        }, 1500);
      },
      error: (error) => {
        console.error('❌ Erro ao criar meta:', error);
        this.toastService.error('❌ Erro ao criar meta. Tente novamente.');
      },
    });
  }

  private updateGoal(goalData: any): void {
    if (!this.goalId) return;

    this.progressService.updateGoal(this.goalId, goalData).subscribe({
      next: () => {
        this.toastService.success('✅ Meta atualizada com sucesso!');
        setTimeout(() => {
          this.router.navigate(['/progress']);
        }, 1500);
      },
      error: (error) => {
        console.error('❌ Erro ao atualizar meta:', error);
        this.toastService.error('❌ Erro ao atualizar meta');
      },
    });
  }
}
