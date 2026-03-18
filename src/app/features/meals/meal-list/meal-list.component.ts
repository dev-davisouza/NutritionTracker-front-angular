// src/app/features/meals/meal-list/meal-list.component.ts

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MealService } from '@/app/core/services/api/meal.service';
import { AuthService } from '@/app/core/services/api/auth.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { ToastService } from '@/app/core/services/toast.service';
import { MealDTO } from '@/app/shared/models/meal.interface';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';

@Component({
  selector: 'app-meal-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StdButtonComponent],
  templateUrl: "./meal-list.component.html"
})
export class MealListComponent implements OnInit {
  private mealService = inject(MealService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  protected loadingService = inject(LoadingService);

  meals: MealDTO[] = [];
  filteredMeals: MealDTO[] = [];
  selectedDate: string = new Date().toISOString().split('T')[0];
  selectedType: string = '';

  mealTypes = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK', 'PRE_WORKOUT', 'POST_WORKOUT'];

  ngOnInit(): void {
    this.loadMeals();
  }

  loadMeals(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) {
      this.toastService.error('Usuário não encontrado');
      return;
    }

    this.mealService.getMealsByUserAndDate(user.id, this.selectedDate).subscribe({
      next: (meals) => {
        this.meals = meals;
        this.filterByType();
      },
      error: (error) => {
        console.error('Erro ao carregar refeições:', error);

        // Mensagem mais amigável baseada no erro
        if (error.status === 400) {
          this.toastService.error('Formato de data inválido. Tente novamente.');
        } else if (error.status === 401) {
          this.toastService.error('Sessão expirada. Faça login novamente.');
        } else {
          this.toastService.error('Erro ao carregar refeições');
        }
      },
    });
  }

  filterByType(): void {
    if (!this.selectedType) {
      this.filteredMeals = this.meals;
    } else {
      this.filteredMeals = this.meals.filter((meal) => meal.type === this.selectedType);
    }
  }

  getMealsByType(type: string): MealDTO[] {
    return this.filteredMeals.filter((meal) => meal.type === type);
  }

  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      BREAKFAST: '🌅 Café da Manhã',
      LUNCH: '☀️ Almoço',
      DINNER: '🌙 Jantar',
      SNACK: '🍎 Lanche',
      PRE_WORKOUT: '💪 Pré-Treino',
      POST_WORKOUT: '🏋️ Pós-Treino',
    };
    return labels[type] || type;
  }

  deleteMeal(meal: MealDTO): void {
    if (confirm(`Tem certeza que deseja excluir "${meal.name}"?`)) {
      this.mealService.deleteMeal(meal.id).subscribe({
        next: () => {
          this.toastService.success('Refeição excluída com sucesso');
          this.loadMeals();
        },
        error: (error) => {
          console.error('Erro ao excluir refeição:', error);
          this.toastService.error('Erro ao excluir refeição');
        },
      });
    }
  }
}
