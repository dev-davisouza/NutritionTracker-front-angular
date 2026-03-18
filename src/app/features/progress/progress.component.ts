// src/app/features/progress/progress.component.ts
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProgressService } from '@/app/core/services/api/progress.service';
import { AuthService } from '@/app/core/services/api/auth.service';
import { UserService } from '@/app/core/services/api/user.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { DailyLogDTO, Goal } from '@/app/shared/models/progress.interface';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { CardComponent } from '@/app/shared/components/Card/card.component';
import { ToastService } from '@/app/core/services/toast.service';
import { ModalComponent } from '@/app/shared/components/Modal/modal.component';
import { WeightChartComponent } from '@/app/shared/components/WeightChart/weight-chart.component';
import {
  DailyMacrosCardComponent,
  MacroGoals,
} from '@/app/shared/components/DailyMacrosCard/daily-macros-card.component';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    StdButtonComponent,
    CardComponent,
    ModalComponent,
    WeightChartComponent, // ✅ Importando o novo componente
    DailyMacrosCardComponent,
  ],
  templateUrl: './progress.component.html',
})
export class ProgressComponent implements OnInit, OnDestroy {
  private progressService = inject(ProgressService);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private toastService = inject(ToastService);
  protected loadingService = inject(LoadingService);
  protected Math = Math;
  private router = inject(Router);

  logs: DailyLogDTO[] = [];
  recentLogs: DailyLogDTO[] = [];
  displayedLogs: DailyLogDTO[] = [];
  activeGoal: Goal | null = null;
  hasActiveGoal = false;

  latestWeight: number | null = null;
  weightChange = 0;
  bmi: number | null = null;
  bmiCategory = '---';
  averageCalories = 0;

  selectedPeriod: 'week' | 'month' | '3months' = 'week';

  // Controles dos modais
  showGoalModal = false;
  showProfileModal = false;

  // Dados do usuário
  user: any = null;
  missingFields: { name: string; label: string; description?: string }[] = [];

  // Gerenciamento de subscriptions
  private subscriptions: Subscription[] = [];
  private dataLoaded = false;
  private isLoadingData = false;
  public userId: number | undefined = undefined;

  // Dados do usuário para cálculos
  private userHeight = 175;

  ngOnInit(): void {
    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions = [];
  }

  /**
   * Carrega dados iniciais com prevenção de múltiplas chamadas
   */
  private loadInitialData(): void {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    this.userId = userData.id || undefined;

    if (!this.userId) {
      this.toastService.error('Usuário não autenticado');
      this.router.navigate(['/login']);
      return;
    }

    if (this.dataLoaded || this.isLoadingData) return;

    this.isLoadingData = true;
    this.loadingService.show();

    const userRequest = this.userService.getUserById(this.userId).pipe(
      catchError((error) => {
        console.error('Erro ao carregar usuário:', error);
        return of(null);
      }),
    );

    const logsRequest = this.progressService.getDailyLogsByUserId(this.userId).pipe(
      catchError((error) => {
        console.error('Erro ao carregar logs:', error);
        return of([]);
      }),
    );

    const goalRequest = this.progressService.getActiveGoalByUserId(this.userId).pipe(
      catchError((error) => {
        if (error.status === 404) {
          return of(null);
        }
        console.error('Erro ao carregar meta:', error);
        return of(null);
      }),
    );

    const subscription = forkJoin({
      user: userRequest,
      logs: logsRequest,
      goal: goalRequest,
    })
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.dataLoaded = true;
          this.isLoadingData = false;
        }),
      )
      .subscribe({
        next: (results) => {
          if (results.user) {
            this.user = results.user;
            if (results.user.height) {
              this.userHeight = results.user.height;
            }
            this.checkMissingFields();
          }

          if (results.logs && results.logs.length > 0) {
            this.logs = results.logs.sort(
              (a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime(),
            );
            this.recentLogs = this.logs.slice(0, 5);
            this.updateStats();
            this.filterLogsByPeriod();
          }

          if (results.goal) {
            this.activeGoal = results.goal;
            this.hasActiveGoal = true;
          } else {
            this.hasActiveGoal = false;
            this.activeGoal = null;

            setTimeout(() => {
              if (!this.hasActiveGoal && this.dataLoaded) {
                this.showGoalModal = true;
              }
            }, 1000);
          }
        },
        error: (error) => {
          console.error('Erro ao carregar dados:', error);
          this.toastService.error('Erro ao carregar dados');
        },
      });

    this.subscriptions.push(subscription);
  }

  /**
   * ✅ Converte User para MacroGoals (formato esperado pelo componente)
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

  /**
   * Verifica quais campos do perfil estão faltando
   */
  checkMissingFields(): void {
    if (!this.user) return;

    this.missingFields = [];

    if (!this.user.height) {
      this.missingFields.push({
        name: 'height',
        label: 'Altura',
        description: 'necessário para calcular IMC',
      });
    }

    if (!this.user.weight) {
      this.missingFields.push({
        name: 'weight',
        label: 'Peso',
        description: 'necessário para calcular IMC e metas',
      });
    }

    if (!this.user.birthDate) {
      this.missingFields.push({
        name: 'birthDate',
        label: 'Data de nascimento',
        description: 'necessário para calcular idade e metabolismo',
      });
    }

    if (!this.user.gender) {
      this.missingFields.push({
        name: 'gender',
        label: 'Gênero',
        description: 'necessário para fórmulas de metabolismo',
      });
    }

    if (!this.user.activityLevel) {
      this.missingFields.push({
        name: 'activityLevel',
        label: 'Nível de atividade',
        description: 'necessário para calcular gasto calórico',
      });
    }

    if (this.missingFields.length > 0 && this.dataLoaded) {
      setTimeout(() => {
        this.showProfileModal = true;
      }, 1000);
    }
  }

  // Métodos para modal de meta
  openCreateGoalModal(): void {
    this.showGoalModal = true;
  }

  closeGoalModal(): void {
    this.showGoalModal = false;
  }

  goToCreateGoal(): void {
    this.showGoalModal = false;
    this.router.navigate(['/progress/goals/new']);
  }

  // Métodos para modal de perfil
  closeProfileModal(): void {
    this.showProfileModal = false;
  }

  goToProfile(): void {
    this.showProfileModal = false;
    this.router.navigate(['/profile']);
  }

  updateStats(): void {
    if (this.logs.length === 0) return;

    this.latestWeight = this.logs[0].weight;

    if (this.logs.length > 1) {
      this.weightChange = this.logs[0].weight - this.logs[this.logs.length - 1].weight;
    }

    if (this.user?.height && this.latestWeight) {
      const heightInMeters = this.user.height / 100;
      this.bmi = Number((this.latestWeight / (heightInMeters * heightInMeters)).toFixed(1));

      if (this.bmi < 18.5) this.bmiCategory = 'Abaixo do peso';
      else if (this.bmi < 25) this.bmiCategory = 'Peso normal';
      else if (this.bmi < 30) this.bmiCategory = 'Sobrepeso';
      else this.bmiCategory = 'Obesidade';
    }

    const lastWeekLogs = this.logs.slice(0, Math.min(7, this.logs.length));
    const totalCalories = lastWeekLogs.reduce(
      (sum, log) => sum + (log.totalCaloriesConsumed || 0),
      0,
    );
    this.averageCalories = Math.round(totalCalories / lastWeekLogs.length);
  }

  filterLogsByPeriod(): void {
    if (this.logs.length === 0) return;

    const now = new Date();
    const periods = {
      week: 7,
      month: 30,
      '3months': 90,
    };

    const daysToShow = periods[this.selectedPeriod];
    const cutoffDate = new Date();
    cutoffDate.setDate(now.getDate() - daysToShow);

    this.displayedLogs = this.logs
      .filter((log) => new Date(log.logDate) >= cutoffDate)
      .sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());
  }

  getWeightHeight(weight: number): number {
    if (this.displayedLogs.length === 0) return 30;

    const weights = this.displayedLogs.map((l) => l.weight);
    const maxWeight = Math.max(...weights, 100);
    const minWeight = Math.min(...weights, 50);
    const range = maxWeight - minWeight;
    return 30 + ((weight - minWeight) / range) * 170;
  }

  getWeightChange(log: DailyLogDTO): number {
    const index = this.logs.findIndex((l) => l.id === log.id);
    if (index === this.logs.length - 1) return 0;
    const previousLog = this.logs[index + 1];
    return Number((log.weight - previousLog.weight).toFixed(1));
  }

  getGoalIcon(type: string): string {
    const icons: Record<string, string> = {
      WEIGHT_LOSS: '⬇️',
      WEIGHT_GAIN: '⬆️',
      MAINTENANCE: '⚖️',
      MUSCLE_GAIN: '💪',
      BODY_RECOMP: '🔄',
    };
    return icons[type] || '🎯';
  }

  getGoalLabel(type: string): string {
    const labels: Record<string, string> = {
      WEIGHT_LOSS: 'Perda de Peso',
      WEIGHT_GAIN: 'Ganho de Peso',
      MAINTENANCE: 'Manutenção',
      MUSCLE_GAIN: 'Ganho Muscular',
      BODY_RECOMP: 'Recomposição Corporal',
    };
    return labels[type] || type;
  }

  editLog(log: DailyLogDTO): void {
    this.router.navigate(['/progress/logs', log.id, 'edit']);
  }

  deleteLog(log: DailyLogDTO): void {
    if (confirm(`Tem certeza que deseja excluir o registro de ${log.logDate}?`)) {
      const subscription = this.progressService.deleteDailyLog(log.id).subscribe({
        next: () => {
          this.toastService.success('Registro excluído com sucesso!');
          this.logs = this.logs.filter((l) => l.id !== log.id);
          this.recentLogs = this.recentLogs.filter((l) => l.id !== log.id);
          this.updateStats();
          this.filterLogsByPeriod();
        },
        error: (error) => {
          console.error('Erro ao excluir registro:', error);
          this.toastService.error('Erro ao excluir registro');
        },
      });
      this.subscriptions.push(subscription);
    }
  }

  // Método para lidar com mudança de período no gráfico
  onChartPeriodChange(period: string): void {
    console.log('Período do gráfico alterado:', period);
    // Atualiza o período selecionado se necessário
    if (period === 'week' || period === 'month' || period === '3months' || period === 'all') {
      this.selectedPeriod = period as any;
    }
  }
}
