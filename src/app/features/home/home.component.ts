// src/app/features/home/home.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { MealService } from '@/app/core/services/api/meal.service';
import { ProgressService } from '@/app/core/services/api/progress.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '@/app/core/services/api/auth.service';
import { HeroSectionComponent } from './components/hero-section.component';
import { FeaturesSectionComponent } from './components/features-section.component';
import { TestimonialsSectionComponent } from './components/testimonials-section.component';
import { CtaSectionComponent } from './components/cta-section.component';
import { FooterComponent } from './components/footer.component';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    HeroSectionComponent,
    FeaturesSectionComponent,
    TestimonialsSectionComponent,
    CtaSectionComponent,
    FooterComponent,
    StdButtonComponent,
  ],
  template: `
    @if (isAuthenticated) {
      <!-- Home para usuários logados -->
      <div class="min-h-screen bg-light-bg dark:bg-dark-bg">
        <!-- Hero Section Personalizada -->
        <section
          class="relative overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-blue-800 dark:to-indigo-900 pt-20"
        >
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div class="text-center">
              <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">
                Olá, {{ user?.fullName || 'Usuário' }}! 👋
              </h1>
              <p class="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Que bom ter você de volta! Continue acompanhando seu progresso e alcançando suas
                metas.
              </p>

              <div class="flex flex-wrap gap-4 justify-center">
                <std-button routerLink="/dashboard" color="white" size="lg">
                  Ir para Dashboard
                </std-button>
                <std-button routerLink="/meals/new" color="white" variant="outline" size="lg">
                  + Nova Refeição
                </std-button>
              </div>
            </div>

            <!-- Stats Rápidas -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
              <div class="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div class="text-3xl font-bold text-white">{{ todayMealsCount || 0 }}</div>
                <div class="text-blue-100 mt-2">Refeições hoje</div>
              </div>
              <div class="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div class="text-3xl font-bold text-white">{{ todayCalories || 0 }}</div>
                <div class="text-blue-100 mt-2">Calorias consumidas</div>
              </div>
              <div class="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div class="text-3xl font-bold text-white">{{ streakDays || 0 }}</div>
                <div class="text-blue-100 mt-2">Dias consecutivos</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Últimas Refeições -->
        <section class="py-16 bg-white dark:bg-dark-card">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
              Suas Últimas Refeições
            </h2>

            @if (recentMeals.length > 0) {
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                @for (meal of recentMeals; track meal.id) {
                  <div class="bg-gray-50 dark:bg-dark-hover rounded-lg p-4">
                    <div class="flex items-center gap-3 mb-2">
                      <span class="text-2xl">{{ getMealIcon(meal.type) }}</span>
                      <div>
                        <h3 class="font-semibold text-gray-900 dark:text-white">{{ meal.name }}</h3>
                        <p class="text-xs text-gray-500 dark:text-gray-400">
                          {{ meal.consumedAt | date: 'HH:mm' }}
                        </p>
                      </div>
                    </div>
                    <p class="text-sm text-gray-600 dark:text-gray-400">
                      {{ getMealDescription(meal) }}
                    </p>
                    <p class="text-xs font-medium text-blue-600 dark:text-blue-400 mt-2">
                      {{ meal.totalCalories || 0 }} kcal
                    </p>
                  </div>
                }
              </div>

              <div class="text-center mt-8">
                <std-button routerLink="/meals" color="blue" size="md">
                  Ver todas as refeições
                </std-button>
              </div>
            } @else {
              <div class="text-center py-12 bg-gray-50 dark:bg-dark-hover rounded-xl">
                <p class="text-gray-500 dark:text-gray-400 mb-4">
                  Você ainda não registrou nenhuma refeição hoje.
                </p>
                <std-button routerLink="/meals/new" color="blue" size="md">
                  Registrar primeira refeição
                </std-button>
              </div>
            }
          </div>
        </section>

        <!-- Progresso Rápido -->
        <section class="py-16 bg-gray-50 dark:bg-dark-bg">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">Seu Progresso</h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
              <!-- Gráfico de Peso -->
              <div class="bg-white dark:bg-dark-card rounded-xl p-6">
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Evolução do Peso
                </h3>
                @if (weeklyWeights.length > 0) {
                  <div class="h-48 flex items-end justify-between gap-2">
                    @for (weight of weeklyWeights; track weight.date) {
                      <div class="flex-1 flex flex-col items-center">
                        <div
                          class="w-full bg-blue-500 dark:bg-blue-400 rounded-t-lg"
                          [style.height.px]="getWeightHeight(weight.value)"
                        ></div>
                        <span class="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          {{ weight.date | date: 'dd/MM' }}
                        </span>
                      </div>
                    }
                  </div>
                } @else {
                  <p class="text-gray-500 dark:text-gray-400 text-center py-8">
                    Nenhum registro de peso ainda.
                  </p>
                }
              </div>

              <!-- Meta Atual -->
              <div class="bg-white dark:bg-dark-card rounded-xl p-6">
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Meta Atual</h3>
                @if (activeGoal) {
                  <div>
                    <div class="flex items-center gap-2 mb-4">
                      <span class="text-2xl">{{ getGoalIcon(activeGoal.type) }}</span>
                      <span class="font-medium text-gray-900 dark:text-white">
                        {{ getGoalLabel(activeGoal.type) }}
                      </span>
                    </div>
                    <div class="space-y-2">
                      <div class="flex justify-between text-sm">
                        <span class="text-gray-500 dark:text-gray-400">Progresso:</span>
                        <span class="font-medium text-gray-900 dark:text-white">
                          {{ calculateGoalProgress() }}%
                        </span>
                      </div>
                      <div class="w-full bg-gray-200 dark:bg-dark-hover rounded-full h-2">
                        <div
                          class="bg-green-600 dark:bg-green-400 h-2 rounded-full"
                          [style.width.%]="calculateGoalProgress()"
                        ></div>
                      </div>
                    </div>
                  </div>
                } @else {
                  <p class="text-gray-500 dark:text-gray-400 mb-4">
                    Você ainda não definiu uma meta.
                  </p>
                  <std-button routerLink="/progress/goals/new" color="green" size="sm">
                    Definir Meta
                  </std-button>
                }
              </div>
            </div>
          </div>
        </section>

        <!-- Seções públicas (mantidas) -->
        <app-features-section />
        <app-testimonials-section />
        <app-footer />
      </div>
    } @else {
      <!-- Home pública (não logado) - mantém o comportamento original -->
      <app-hero-section />
      <app-features-section />
      <app-testimonials-section />
      <app-cta-section />
      <app-footer />
    }
  `,
})
export class HomeComponent implements OnInit {
  private authService = inject(AuthService);
  private mealService = inject(MealService);
  private progressService = inject(ProgressService);

  isAuthenticated = false;
  user: any = null;

  // Dados do dashboard resumido
  todayMealsCount = 0;
  todayCalories = 0;
  streakDays = 0;
  recentMeals: any[] = [];

  // Dados de progresso
  weeklyWeights: { date: Date; value: number }[] = [];
  activeGoal: any = null;

  ngOnInit(): void {
    this.isAuthenticated = this.authService.isAuthenticated();

    if (this.isAuthenticated) {
      this.loadUserData();
      this.loadTodayStats();
      this.loadRecentMeals();
      this.loadProgressData();
    }
  }

  loadUserData(): void {
    const userData = localStorage.getItem('user');
    if (userData) {
      this.user = JSON.parse(userData);
    }
  }

  loadTodayStats(): void {
    const today = new Date().toISOString().split('T')[0];
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!user.id) return;

    this.mealService.getMealsByUserAndDate(user.id, today).subscribe({
      next: (meals) => {
        this.todayMealsCount = meals.length;
        this.todayCalories = meals.reduce((sum, meal) => sum + (meal.totalCalories || 0), 0);
      },
      error: (error) => console.error('Erro ao carregar stats:', error),
    });
  }

  loadRecentMeals(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) return;

    this.mealService.getMealsByUserId(user.id).subscribe({
      next: (meals) => {
        this.recentMeals = meals
          .sort((a, b) => new Date(b.consumedAt).getTime() - new Date(a.consumedAt).getTime())
          .slice(0, 4);
      },
      error: (error) => console.error('Erro ao carregar refeições:', error),
    });
  }

  loadProgressData(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) return;

    // Carregar peso
    this.progressService.getDailyLogsByUserId(user.id).subscribe({
      next: (logs) => {
        const last7Days = logs
          .sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime())
          .slice(-7);

        this.weeklyWeights = last7Days.map((log) => ({
          date: new Date(log.logDate),
          value: log.weight,
        }));
      },
      error: (error) => console.error('Erro ao carregar peso:', error),
    });

    // Carregar meta ativa
    this.progressService.getActiveGoalByUserId(user.id).subscribe({
      next: (goal) => (this.activeGoal = goal),
      error: () => (this.activeGoal = null),
    });
  }

  getWeightHeight(weight: number): number {
    if (this.weeklyWeights.length === 0) return 30;

    const weights = this.weeklyWeights.map((w) => w.value);
    const maxWeight = Math.max(...weights, 100);
    const minWeight = Math.min(...weights, 50);
    const range = maxWeight - minWeight;

    return 30 + ((weight - minWeight) / range) * 150;
  }

  calculateGoalProgress(): number {
    if (!this.activeGoal || !this.user?.weight) return 0;

    const totalChange = Math.abs(this.activeGoal.targetWeight - this.activeGoal.startingWeight);
    const currentChange = Math.abs(this.user.weight - this.activeGoal.startingWeight);

    return Math.min(100, Math.round((currentChange / totalChange) * 100));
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

  getMealDescription(meal: any): string {
    if (!meal.mealItems || meal.mealItems.length === 0) {
      return 'Sem itens registrados';
    }
    return (
      meal.mealItems
        .slice(0, 2)
        .map((item: any) => item.food.name)
        .join(', ') + (meal.mealItems.length > 2 ? '...' : '')
    );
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
}
