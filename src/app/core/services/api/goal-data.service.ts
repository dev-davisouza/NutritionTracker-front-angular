// src/app/core/services/api/goal-data.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { ConfigService } from '../config.service';
import { BaseApiService } from './base-api.service';
import { CacheService } from '../cache.service';

export interface GoalData {
  type: string | null;
  weeklyLossGoal: number | null;
  isActive: boolean;
}

export interface CalorieAdjustment {
  maintenanceCalories: number;
  adjustedCalories: number;
  difference: number;
  differencePercentage: number;
  type: 'deficit' | 'surplus' | 'maintenance';
  formula: string;
}

@Injectable({
  providedIn: 'root',
})
export class GoalDataService extends BaseApiService {
  private cacheService = inject(CacheService);
  private readonly CACHE_PREFIX = 'goal_data_';

  constructor(http: HttpClient, config: ConfigService) {
    super(http, config);
  }

  /**
   * Busca a meta ativa do usuário com cache
   */
  getActiveGoal(userId: number): Observable<GoalData | null> {
    const cacheKey = `${this.CACHE_PREFIX}${userId}`;

    // Tenta recuperar do cache primeiro
    const cached = this.cacheService.get<GoalData>(cacheKey);
    if (cached !== null) {
      return of(cached);
    }

    // Se não estiver em cache, faz a requisição
    return this.http.get<any>(`${this.endpoints.progress.GOAL_BY_USER(userId)}/active`).pipe(
      map((goal) => ({
        type: goal?.type || null,
        weeklyLossGoal: goal?.weeklyLossGoal || null,
        isActive: goal?.isActive || false,
      })),
      tap((goalData) => {
        // Armazena no cache por 5 minutos
        this.cacheService.set(cacheKey, goalData);
      }),
      catchError((error) => {
        // 404 é esperado quando não tem meta
        if (error.status === 404) {
          // Cache de "sem meta" por 1 minuto (para não ficar tentando toda hora)
          this.cacheService.set(cacheKey, null, 60 * 1000);
          return of(null);
        }
        console.error('Erro ao carregar meta:', error);
        return of(null);
      }),
    );
  }

  /**
   * Força a atualização do cache da meta
   */
  refreshActiveGoal(userId: number): Observable<GoalData | null> {
    const cacheKey = `${this.CACHE_PREFIX}${userId}`;
    this.cacheService.remove(cacheKey);
    return this.getActiveGoal(userId);
  }

  /**
   * Limpa o cache da meta de um usuário
   */
  clearGoalCache(userId: number): void {
    this.cacheService.remove(`${this.CACHE_PREFIX}${userId}`);
  }

  /**
   * Calcula o ajuste calórico baseado no tipo de meta
   */
  calculateCalorieAdjustment(
    maintenanceCalories: number,
    goalType: string | null,
    weeklyChangeGoal: number | null,
  ): CalorieAdjustment {
    // Se não tiver meta ativa, é manutenção
    if (!goalType) {
      return {
        maintenanceCalories,
        adjustedCalories: maintenanceCalories,
        difference: 0,
        differencePercentage: 0,
        type: 'maintenance',
        formula: 'Mifflin-St Jeor (Manutenção)',
      };
    }

    let adjustedCalories = maintenanceCalories;
    let type: 'deficit' | 'surplus' | 'maintenance' = 'maintenance';
    let formula = 'Mifflin-St Jeor';

    switch (goalType) {
      case 'WEIGHT_LOSS':
        // Déficit de 500 calorias (equivalente a ~0.5kg por semana)
        adjustedCalories = Math.max(maintenanceCalories - 500, 1200);
        type = 'deficit';
        formula += ' com déficit de 500 kcal (perda de ~0.5kg/semana)';

        // Se tiver meta semanal personalizada, usa cálculo mais preciso
        if (weeklyChangeGoal && weeklyChangeGoal < 0) {
          const dailyDeficit = (Math.abs(weeklyChangeGoal) * 7700) / 7;
          adjustedCalories = Math.max(maintenanceCalories - dailyDeficit, 1200);
          formula = `Mifflin-St Jeor com déficit de ${dailyDeficit.toFixed(0)} kcal (perda de ${Math.abs(weeklyChangeGoal)}kg/semana)`;
        }
        break;

      case 'WEIGHT_GAIN':
      case 'MUSCLE_GAIN':
        // Superávit de 500 calorias
        adjustedCalories = maintenanceCalories + 500;
        type = 'surplus';
        formula += ' com superávit de 500 kcal (ganho de ~0.5kg/semana)';

        if (weeklyChangeGoal && weeklyChangeGoal > 0) {
          const dailySurplus = (weeklyChangeGoal * 7700) / 7;
          adjustedCalories = maintenanceCalories + dailySurplus;
          formula = `Mifflin-St Jeor com superávit de ${dailySurplus.toFixed(0)} kcal (ganho de ${weeklyChangeGoal}kg/semana)`;
        }
        break;

      case 'MAINTENANCE':
      case 'BODY_RECOMP':
        type = 'maintenance';
        formula += ' (Manutenção)';
        break;
    }

    const difference = adjustedCalories - maintenanceCalories;
    const differencePercentage = (difference / maintenanceCalories) * 100;

    return {
      maintenanceCalories,
      adjustedCalories,
      difference,
      differencePercentage,
      type,
      formula,
    };
  }
}
