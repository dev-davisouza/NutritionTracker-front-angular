// src/app/shared/components/DailyMacrosCard/daily-macros-card.component.ts
import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  inject,
  ChangeDetectorRef,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../Card/card.component';
import { GoalDataService, CalorieAdjustment } from '@/app/core/services/api/goal-data.service';
import { Subscription } from 'rxjs';

export interface MacroGoals {
  dailyCalorieGoal?: number | null;
  proteinGoal?: number | null;
  carbGoal?: number | null;
  fatGoal?: number | null;
}

@Component({
  selector: 'daily-macros-card',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './daily-macros-card.component.html',
})
export class DailyMacrosCardComponent implements OnInit, OnDestroy, OnChanges {
  private goalDataService = inject(GoalDataService);
  private cdr = inject(ChangeDetectorRef);
  protected Math = Math;

  @Input() macros: MacroGoals = {};
  @Input() title = '🎯 Metas Diárias';
  @Input() showTitle = true;
  @Input() showFormula = true;
  @Input() showAdjustmentSummary = true;
  @Input() showDisclaimer = true;
  @Input() disclaimerText = 'Suas metas são calculadas automaticamente...';
  @Input() columns: 2 | 4 = 4;
  @Input() useCard = false;
  @Input() paddingX: 4 | 6 | 8 = 6;
  @Input() paddingY: 4 | 6 | 8 = 6;
  @Input() marginBottom: 4 | 6 | 8 | 10 = 6;
  @Input() showCalories = true;
  @Input() showProtein = true;
  @Input() showCarbs = true;
  @Input() showFat = true;
  @Input() userId?: number;

  @Output() macrosChanged = new EventEmitter<MacroGoals>();

  calorieAdjustment: CalorieAdjustment | null = null;

  private goalSubscription: Subscription | null = null;
  private currentUserId: number | null = null;
  private isLoading = false;

  ngOnInit(): void {
    this.loadGoalData();
  }

  ngOnDestroy(): void {
    this.goalSubscription?.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['userId'] || changes['macros']) && !this.isLoading) {
      this.loadGoalData();
    }
  }

  private loadGoalData(): void {
    if (this.isLoading) return;

    const userId = this.userId || this.getUserIdFromStorage();

    if (!userId || !this.macros.dailyCalorieGoal) {
      this.calorieAdjustment = null;
      this.cdr.markForCheck();
      return;
    }

    if (this.currentUserId === userId) return;

    this.isLoading = true;
    this.currentUserId = userId;
    this.goalSubscription?.unsubscribe();

    this.goalSubscription = this.goalDataService.getActiveGoal(userId).subscribe({
      next: (goalData) => {
        this.calorieAdjustment = this.goalDataService.calculateCalorieAdjustment(
          this.macros.dailyCalorieGoal!,
          goalData?.type || null,
          goalData?.weeklyLossGoal || null,
        );

        if (
          this.calorieAdjustment &&
          this.calorieAdjustment.adjustedCalories !== this.calorieAdjustment.maintenanceCalories
        ) {
          const adjustedMacros = this.calculateHigherCarbMacros(
            this.calorieAdjustment.adjustedCalories,
            this.getUserWeight(),
          );

          // Emite as macros ajustadas para o componente pai
          const newMacros = { ...this.macros, ...adjustedMacros };
          this.macrosChanged.emit(newMacros);
        }

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Erro ao carregar meta:', error);
        this.calorieAdjustment = null;
        this.currentUserId = null;
        this.cdr.markForCheck();
      },
      complete: () => {
        this.isLoading = false;
        this.goalSubscription = null;
        this.cdr.markForCheck();
      },
    });
  }

  private getUserWeight(): number {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        return user.weight || 70;
      }
    } catch (error) {
      console.error('Erro ao ler localStorage:', error);
    }
    return 70;
  }

  private getUserIdFromStorage(): number | null {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        return user.id || null;
      }
    } catch (error) {
      console.error('Erro ao ler localStorage:', error);
    }
    return null;
  }

  getFormulaBadgeClass(): string {
    if (!this.calorieAdjustment) {
      return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
    switch (this.calorieAdjustment.type) {
      case 'deficit':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
      case 'surplus':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
      default:
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300';
    }
  }

  getDifferenceBadgeClass(): string {
    if (!this.calorieAdjustment) return 'bg-gray-500 text-white';
    return this.calorieAdjustment.difference < 0
      ? 'bg-red-500 text-white'
      : 'bg-green-500 text-white';
  }

  getDifferenceTooltip(): string {
    if (!this.calorieAdjustment) return '';
    const type = this.calorieAdjustment.type === 'deficit' ? 'déficit' : 'superávit';
    return `${type} de ${Math.abs(this.calorieAdjustment.difference)} calorias`;
  }

  getAdjustmentSummaryClass(): string {
    if (!this.calorieAdjustment) return '';
    return this.calorieAdjustment.type === 'deficit'
      ? 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'
      : 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200';
  }

  getAdjustmentIcon(): string {
    if (!this.calorieAdjustment) return '⚖️';
    switch (this.calorieAdjustment.type) {
      case 'deficit':
        return '⬇️';
      case 'surplus':
        return '⬆️';
      default:
        return '🔄';
    }
  }

  getAdjustmentSummaryText(): string {
    if (!this.calorieAdjustment) return '';
    const absDiff = Math.abs(this.calorieAdjustment.difference);
    const percentage = this.calorieAdjustment.differencePercentage.toFixed(1);
    switch (this.calorieAdjustment.type) {
      case 'deficit':
        return `🍽️ Você está em déficit calórico de ${absDiff} kcal (${percentage}% abaixo da manutenção)`;
      case 'surplus':
        return `💪 Você está em superávit calórico de ${absDiff} kcal (${percentage}% acima da manutenção)`;
      default:
        return `⚖️ Você está em manutenção calórica`;
    }
  }

  getStatusBadgeClass(): string {
    if (!this.calorieAdjustment) {
      return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
    switch (this.calorieAdjustment.type) {
      case 'deficit':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-l-4 border-red-500';
      case 'surplus':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-l-4 border-green-500';
      default:
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-l-4 border-blue-500';
    }
  }

  getStatusIcon(): string {
    if (!this.calorieAdjustment) return '⚖️';
    switch (this.calorieAdjustment.type) {
      case 'deficit':
        return '⬇️';
      case 'surplus':
        return '⬆️';
      default:
        return '⚖️';
    }
  }

  getStatusText(): string {
    if (!this.calorieAdjustment) return 'Manutenção';
    switch (this.calorieAdjustment.type) {
      case 'deficit':
        return `Déficit de ${Math.abs(this.calorieAdjustment.difference)} kcal`;
      case 'surplus':
        return `Superávit de ${this.calorieAdjustment.difference} kcal`;
      default:
        return 'Manutenção';
    }
  }

  getFormulaText(): string {
    if (!this.calorieAdjustment) return 'Mifflin-St Jeor';
    const absDiff = Math.abs(this.calorieAdjustment.difference);
    switch (this.calorieAdjustment.type) {
      case 'deficit':
        return `Mifflin-St Jeor com déficit de ${absDiff} kcal (perda de ${((absDiff * 7) / 7700).toFixed(1)}kg/semana)`;
      case 'surplus':
        return `Mifflin-St Jeor com superávit de ${absDiff} kcal (ganho de ${((absDiff * 7) / 7700).toFixed(1)}kg/semana)`;
      default:
        return 'Mifflin-St Jeor (Manutenção)';
    }
  }

  private calculateHigherCarbMacros(
    tdee: number,
    weight: number,
  ): {
    protein: number;
    fat: number;
    carbs: number;
  } {
    const proteinCalories = tdee * 0.3;
    const protein = Math.round(proteinCalories / 4);

    const fatCalories = tdee * 0.2;
    const fat = Math.round(fatCalories / 9);

    const carbsCalories = tdee * 0.5;
    const carbs = Math.round(carbsCalories / 4);

    return { protein, fat, carbs };
  }
}
