// src/app/features/dashboard/dashboard.component.ts
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, of, Observable } from 'rxjs';
import { finalize, tap, catchError } from 'rxjs/operators';
import { AuthService } from '@/app/core/services/api/auth.service';
import { MealService } from '@/app/core/services/api/meal.service';
import { ProgressService } from '@/app/core/services/api/progress.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { WeightChartComponent } from '@/app/shared/components/WeightChart/weight-chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    StdButtonComponent,
    WeightChartComponent, // ✅ Importando o novo componente
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private mealService = inject(MealService);
  private progressService = inject(ProgressService);
  protected loadingService = inject(LoadingService);
  private cdr = inject(ChangeDetectorRef);
  protected Math = Math;

  isAuthenticated = false;
  user: any = null;

  todayMeals: any[] = [];
  todayMealsCount = 0;
  todayTotalCalories = 0;

  latestWeight: number | null = null;
  lastLogDate: string | null = null;
  weightChange = 0;

  weeklyLogs: any[] = [];

  averageDailyCalories = 0;
  minWeight = 0;
  maxWeight = 0;

  isLoadingMeals = false;
  isLoadingWeight = false;

  skeletonArray = [1, 2, 3, 4, 5, 6, 7];
  mealSkeletonArray = [1, 2, 3, 4];
  statSkeletonArray = [1, 2, 3, 4];

  ngOnInit(): void {
    this.isAuthenticated = this.authService.isAuthenticated();

    if (this.isAuthenticated) {
      this.loadUserFromStorage();

      const userId = this.user?.id;
      if (!userId) return;

      // Mostra loading uma única vez
      this.loadingService.show();

      // Executa todas as chamadas em paralelo
      forkJoin({
        meals: this.loadTodayMeals(userId),
        weight: this.loadWeightData(userId),
      })
        .pipe(
          finalize(() => {
            this.loadingService.hide();
            this.cdr.markForCheck();
          }),
        )
        .subscribe({
          next: (results) => {
            console.log('✅ Todos os dados carregados:', results);
          },
          error: (error) => {
            console.error('❌ Erro ao carregar dados:', error);
          },
        });
    }
  }

  private loadUserFromStorage(): void {
    const userData = localStorage.getItem('user');
    if (userData) {
      this.user = JSON.parse(userData);
      if (this.user?.weight) {
        this.latestWeight = this.user.weight;
      }
    }
  }

  private loadTodayMeals(userId: number): Observable<any[]> {
    const today = new Date().toISOString().split('T')[0];

    this.isLoadingMeals = true;

    return this.mealService.getMealsByUserAndDate(userId, today).pipe(
      tap((meals) => {
        this.todayMeals = meals;
        this.todayMealsCount = meals.length;
        this.todayTotalCalories = meals.reduce((sum, meal) => sum + (meal.totalCalories || 0), 0);
        console.log('✅ Refeições carregadas:', meals.length);
      }),
      catchError((error) => {
        console.error('❌ Erro ao carregar refeições:', error);
        return of([]);
      }),
      finalize(() => {
        this.isLoadingMeals = false;
        this.cdr.markForCheck();
      }),
    );
  }

  private loadWeightData(userId: number): Observable<any[]> {
    this.isLoadingWeight = true;

    return this.progressService.getDailyLogsByUserId(userId).pipe(
      tap((logs) => {
        if (logs.length > 0) {
          // Ordena do mais recente para o mais antigo
          const sortedLogs = logs.sort(
            (a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime(),
          );

          this.latestWeight = sortedLogs[0].weight;
          this.lastLogDate = sortedLogs[0].logDate;

          // Atualiza o peso no objeto user e no localStorage
          if (this.user) {
            const updatedUser = { ...this.user, weight: this.latestWeight };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            this.user = updatedUser;
          }

          // Calcula variação de peso
          if (sortedLogs.length > 1) {
            this.weightChange = sortedLogs[0].weight - sortedLogs[sortedLogs.length - 1].weight;
          }

          // Últimos 7 dias para o gráfico
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

          this.weeklyLogs = sortedLogs
            .filter((log) => new Date(log.logDate) >= sevenDaysAgo)
            .sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());

          // Calcula estatísticas
          this.calculateStats(logs);
        }
        console.log('✅ Logs de peso carregados:', logs.length);
      }),
      catchError((error) => {
        console.error('❌ Erro ao carregar logs de peso:', error);
        // 404 é esperado se não houver logs
        if (error.status === 404) {
          console.log('ℹ️ Nenhum log de peso encontrado');
        }
        return of([]);
      }),
      finalize(() => {
        this.isLoadingWeight = false;
        this.cdr.markForCheck();
      }),
    );
  }

  calculateStats(logs: any[]): void {
    if (logs.length === 0) return;

    // Calcular média de calorias dos últimos 7 dias
    const lastWeekLogs = logs.slice(0, 7);
    const totalCalories = lastWeekLogs.reduce(
      (sum, log) => sum + (log.totalCaloriesConsumed || 0),
      0,
    );
    this.averageDailyCalories = Math.round(totalCalories / lastWeekLogs.length);

    // Calcular menor e maior peso de todos os registros
    const weights = logs.map((log) => log.weight);
    this.minWeight = Math.min(...weights);
    this.maxWeight = Math.max(...weights);
  }

  getTimeGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'bom dia';
    if (hour < 18) return 'boa tarde';
    return 'boa noite';
  }

  get calorieProgress(): number {
    if (!this.user?.dailyCalorieGoal) return 0;
    return Math.min(100, (this.todayTotalCalories / this.user.dailyCalorieGoal) * 100);
  }

  getWeightHeight(weight: number): number {
    if (this.weeklyLogs.length === 0) return 30;
    const weights = this.weeklyLogs.map((l) => l.weight);
    const maxWeight = Math.max(...weights, 100);
    const minWeight = Math.min(...weights, 50);
    const range = maxWeight - minWeight;
    return 30 + ((weight - minWeight) / range) * 170;
  }

  getMealIcon(type: string): string {
    const icons: Record<string, string> = {
      BREAKFAST: '🌅',
      LUNCH: '☀️',
      DINNER: '🌙',
      SNACK: '🍎',
      PRE_WORKOUT: '💪',
      POST_WORKOUT: '🏋️',
    };
    return icons[type] || '🍽️';
  }

  getMealIconClass(type: string): string {
    const classes: Record<string, string> = {
      BREAKFAST: 'bg-yellow-100 dark:bg-yellow-900/30',
      LUNCH: 'bg-orange-100 dark:bg-orange-900/30',
      DINNER: 'bg-purple-100 dark:bg-purple-900/30',
      SNACK: 'bg-blue-100 dark:bg-blue-900/30',
      PRE_WORKOUT: 'bg-green-100 dark:bg-green-900/30',
      POST_WORKOUT: 'bg-red-100 dark:bg-red-900/30',
    };
    return classes[type] || 'bg-gray-100 dark:bg-gray-800';
  }

  getMealDescription(meal: any): string {
    if (!meal.mealItems || meal.mealItems.length === 0) return 'Sem itens registrados';
    return (
      meal.mealItems
        .slice(0, 2)
        .map((item: any) => item.food.name)
        .join(', ') + (meal.mealItems.length > 2 ? '...' : '')
    );
  }

  // Método para lidar com mudança de período no gráfico
  onChartPeriodChange(period: string): void {
    console.log('Período do gráfico alterado:', period);
    // Se precisar recarregar dados baseado no período, faça aqui
  }
}
