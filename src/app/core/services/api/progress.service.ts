// src/app/core/services/api/progress.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { ConfigService } from '../config.service';
import {
  DailyLogDTO,
  DailyLogCreateDTO,
  Goal,
  SummaryDTO,
} from '@/app/shared/models/progress.interface';

@Injectable({
  providedIn: 'root',
})
export class ProgressService extends BaseApiService {
  constructor(http: HttpClient, config: ConfigService) {
    super(http, config);
  }

  // ============ DAILY LOGS ============

  getDailyLogById(id: number): Observable<DailyLogDTO> {
    return this.http.get<DailyLogDTO>(`${this.config.endpoints.progress.LOGS}/${id}`);
  }

  getDailyLogsByUserId(userId: number): Observable<DailyLogDTO[]> {
    return this.http.get<DailyLogDTO[]>(`${this.config.endpoints.progress.LOG_BY_USER(userId)}`);
  }

  getDailyLogByUserAndDate(userId: number, date: string): Observable<DailyLogDTO> {
    const params = new HttpParams().set('date', date);
    return this.http.get<DailyLogDTO>(`${this.config.endpoints.progress.LOG_BY_DATE(userId)}`, {
      params,
    });
  }

  getDailyLogsByUserAndDateRange(
    userId: number,
    startDate: string,
    endDate: string,
  ): Observable<DailyLogDTO[]> {
    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);

    return this.http.get<DailyLogDTO[]>(
      `${this.config.endpoints.progress.LOG_BY_USER(userId)}/range`,
      { params },
    );
  }

  getDailyLogsByUserAndMonth(
    userId: number,
    year: number,
    month: number,
  ): Observable<DailyLogDTO[]> {
    const params = new HttpParams().set('year', year.toString()).set('month', month.toString());

    return this.http.get<DailyLogDTO[]>(
      `${this.config.endpoints.progress.LOG_BY_USER(userId)}/month`,
      { params },
    );
  }

  createDailyLog(userId: number, logDate: string, weight: number): Observable<DailyLogDTO> {
    const params = new HttpParams().set('logDate', logDate).set('weight', weight.toString());

    return this.http.post<DailyLogDTO>(
      `${this.config.endpoints.progress.LOG_BY_USER(userId)}`,
      null,
      { params },
    );
  }

  updateDailyLog(id: number, dailyLog: DailyLogCreateDTO): Observable<DailyLogDTO> {
    return this.http.put<DailyLogDTO>(`${this.config.endpoints.progress.LOGS}/${id}`, dailyLog);
  }

  updateDailyLogWeight(id: number, weight: number): Observable<DailyLogDTO> {
    const params = new HttpParams().set('weight', weight.toString());
    return this.http.patch<DailyLogDTO>(
      `${this.config.endpoints.progress.LOGS}/${id}/weight`,
      null,
      { params },
    );
  }

  updateWaterIntake(id: number, waterIntake: number): Observable<DailyLogDTO> {
    const params = new HttpParams().set('waterIntake', waterIntake.toString());
    return this.http.patch<DailyLogDTO>(
      `${this.config.endpoints.progress.LOGS}/${id}/water`,
      null,
      { params },
    );
  }

  deleteDailyLog(id: number): Observable<void> {
    return this.http.delete<void>(`${this.config.endpoints.progress.LOGS}/${id}`);
  }

  // ============ GOALS ============

  getGoalById(id: number): Observable<Goal> {
    return this.http.get<Goal>(`${this.config.endpoints.progress.GOALS}/${id}`);
  }

  /**
   * Busca a meta de um usuário (ativa ou inativa)
   */
  getGoalByUserId(userId: number): Observable<Goal> {
    return this.http.get<Goal>(`${this.config.endpoints.progress.GOAL_BY_USER(userId)}`);
  }

  /**
   * Busca APENAS a meta ativa do usuário
   * Retorna 404 se não existir meta ativa
   */
  getActiveGoalByUserId(userId: number): Observable<Goal> {
    return this.http.get<Goal>(`${this.config.endpoints.progress.GOAL_BY_USER(userId)}/active`);
  }

  /**
   * Create a new goal
   */
  createGoal(userId: number, goal: Goal): Observable<Goal> {
    return this.http.post<Goal>(`${this.config.endpoints.progress.GOAL_BY_USER(userId)}`, goal);
  }

  /**
   * Update an existing goal
   */
  updateGoal(goalId: number, goal: Goal): Observable<Goal> {
    return this.http.put<Goal>(`${this.config.endpoints.progress.GOALS}/${goalId}`, goal);
  }

  updateGoalProgress(id: number, currentWeight: number): Observable<Goal> {
    const params = new HttpParams().set('currentWeight', currentWeight.toString());
    return this.http.patch<Goal>(`${this.config.endpoints.progress.GOALS}/${id}/progress`, null, {
      params,
    });
  }

  deleteGoal(id: number): Observable<void> {
    return this.http.delete<void>(`${this.config.endpoints.progress.GOALS}/${id}`);
  }

  // ============ PROGRESS CALCULATIONS ============

  calculateWeeklyProgress(userId: number, startDate: string, endDate: string): Observable<number> {
    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);

    return this.http.get<number>(
      `${this.config.endpoints.progress.LOG_BY_USER(userId)}/progress/weekly`,
      { params },
    );
  }

  calculateAverageDailyCalories(
    userId: number,
    startDate: string,
    endDate: string,
  ): Observable<number> {
    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);

    return this.http.get<number>(
      `${this.config.endpoints.progress.LOG_BY_USER(userId)}/progress/average-calories`,
      { params },
    );
  }

  getProgressSummary(userId: number, startDate: string, endDate: string): Observable<SummaryDTO> {
    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);

    return this.http.get<SummaryDTO>(
      `${this.config.endpoints.progress.LOG_BY_USER(userId)}/summary`,
      { params },
    );
  }
}
