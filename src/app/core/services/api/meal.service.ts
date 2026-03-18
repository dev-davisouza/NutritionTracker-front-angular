// src/app/core/services/api/meal.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { ConfigService } from '../config.service';
import { MealDTO, MealCreateDTO, MealItemDTO } from '@/app/shared/models/meal.interface';

@Injectable({
  providedIn: 'root',
})
export class MealService extends BaseApiService {
  constructor(http: HttpClient, config: ConfigService) {
    super(http, config);
  }

  getAllMeals(): Observable<MealDTO[]> {
    return this.http.get<MealDTO[]>(this.endpoints.meals);
  }

  getMealById(id: number): Observable<MealDTO> {
    return this.http.get<MealDTO>(`${this.endpoints.meals}/${id}`);
  }

  getMealsByUserId(userId: number): Observable<MealDTO[]> {
    return this.http.get<MealDTO[]>(`${this.endpoints.meals}/user/${userId}`);
  }

  /**
   * Busca refeições de um usuário em uma data específica
   * @param userId ID do usuário
   * @param date Data no formato YYYY-MM-DD
   */
  getMealsByUserAndDate(userId: number, date: string): Observable<MealDTO[]> {
    // Criar parâmetros HTTP explicitamente
    const startDate = `${date}T00:00:00`;
    const endDate = `${date}T23:59:59`;

    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);

    return this.http.get<MealDTO[]>(`${this.endpoints.meals}/user/${userId}/date`, { params });
  }

  /**
   * Busca refeições de um usuário em um intervalo de datas
   * @param userId ID do usuário
   * @param startDate Data/hora inicial no formato ISO (YYYY-MM-DDTHH:MM:SS)
   * @param endDate Data/hora final no formato ISO (YYYY-MM-DDTHH:MM:SS)
   */
  getMealsByUserAndDateRange(
    userId: number,
    startDate: string,
    endDate: string,
  ): Observable<MealDTO[]> {
    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);

    return this.http.get<MealDTO[]>(`${this.endpoints.meals}/user/${userId}/date`, { params });
  }

  getMealsByUserAndType(userId: number, type: string): Observable<MealDTO[]> {
    return this.http.get<MealDTO[]>(`${this.endpoints.meals}/user/${userId}/type/${type}`);
  }

  createMeal(meal: MealCreateDTO): Observable<MealDTO> {
    return this.http.post<MealDTO>(this.endpoints.meals, meal);
  }

  createMealForUser(userId: number, meal: MealCreateDTO): Observable<MealDTO> {
    return this.http.post<MealDTO>(`${this.endpoints.meals}/user/${userId}`, meal);
  }

  updateMeal(id: number, meal: MealCreateDTO): Observable<MealDTO> {
    return this.http.put<MealDTO>(`${this.endpoints.meals}/${id}`, meal);
  }

  deleteMeal(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoints.meals}/${id}`);
  }

  // Itens da refeição
  addMealItem(
    mealId: number,
    foodId: number,
    quantity: number,
    notes?: string,
  ): Observable<MealItemDTO> {
    let params = new HttpParams()
      .set('foodId', foodId.toString())
      .set('quantity', quantity.toString());

    if (notes) {
      params = params.set('notes', notes);
    }

    return this.http.post<MealItemDTO>(`${this.endpoints.meals}/${mealId}/items`, null, { params });
  }

  updateMealItem(mealItemId: number, quantity?: number, notes?: string): Observable<MealItemDTO> {
    let params = new HttpParams();
    if (quantity) params = params.set('quantity', quantity.toString());
    if (notes) params = params.set('notes', notes);

    return this.http.put<MealItemDTO>(`${this.endpoints.meals}/items/${mealItemId}`, null, {
      params,
    });
  }

  removeMealItem(mealItemId: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoints.meals}/items/${mealItemId}`);
  }

  getMealItems(mealId: number): Observable<MealItemDTO[]> {
    return this.http.get<MealItemDTO[]>(`${this.endpoints.meals}/${mealId}/items`);
  }
}
