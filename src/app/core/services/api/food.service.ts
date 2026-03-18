// src/app/core/services/api/food.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { ConfigService } from '../config.service';
import { FoodDTO, FoodCreateDTO } from '@/app/shared/models/food.interface';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class FoodService extends BaseApiService {
  private authService = inject(AuthService);

  constructor(http: HttpClient, config: ConfigService) {
    super(http, config);
  }

  getAllFoods(): Observable<FoodDTO[]> {
    return this.http.get<FoodDTO[]>(this.endpoints.foods);
  }

  getFoodById(id: number): Observable<FoodDTO> {
    return this.http.get<FoodDTO>(`${this.endpoints.foods}/${id}`);
  }

  searchFoods(name: string): Observable<FoodDTO[]> {
    return this.http.get<FoodDTO[]>(`${this.endpoints.foods}/search`, {
      params: { name },
    });
  }

  createFood(food: FoodCreateDTO): Observable<FoodDTO> {
    return this.http.post<FoodDTO>(this.endpoints.foods, food);
  }

  updateFood(id: number, food: FoodCreateDTO): Observable<FoodDTO> {
    return this.http.put<FoodDTO>(`${this.endpoints.foods}/${id}`, food);
  }

  deleteFood(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoints.foods}/${id}`);
  }

  getFoodNutrients(foodId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.endpoints.foods}/${foodId}/nutrients`);
  }

  addNutrientToFood(foodId: number, nutrientId: number, amount: number): Observable<FoodDTO> {
    return this.http.post<FoodDTO>(
      `${this.endpoints.foods}/${foodId}/nutrients/${nutrientId}`,
      null,
      { params: { amount: amount.toString() } },
    );
  }

  removeNutrientFromFood(foodId: number, nutrientId: number): Observable<FoodDTO> {
    return this.http.delete<FoodDTO>(`${this.endpoints.foods}/${foodId}/nutrients/${nutrientId}`);
  }

  // ✅ NOVO MÉTODO: Verifica se um alimento foi criado pelo admin
  isAdminFood(food: FoodDTO): boolean {
    return food.createdByRole === 'ADMIN';
  }

  // ✅ NOVO MÉTODO: Verifica se o usuário atual pode editar/excluir um alimento
  canEditFood(food: FoodDTO): boolean {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return false;

    // Admin pode editar tudo
    if (currentUser.role === 'ADMIN') return true;

    // Usuário comum só pode editar alimentos que ele mesmo criou
    return food.createdByRole === 'USER' && food.createdByUserId === currentUser.id;
  }

  // ✅ NOVO MÉTODO: Retorna o tooltip apropriado baseado no criador
  getFoodCreatorTooltip(food: FoodDTO): string {
    if (food.createdByRole === 'ADMIN') {
      return 'Alimento global criado pelo administrador';
    }
    return 'Alimento criado por você';
  }

  private getCurrentUser(): any {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  }
}
