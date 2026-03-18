// src/app/features/foods/food-list/food-list.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FoodService } from '@/app/core/services/api/food.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { FoodDTO, NutrientDTO } from '@/app/shared/models/food.interface';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { InputComponent } from '@/app/shared/components/Input/input.component';
import { AdminFlagComponent } from '@/app/shared/components/AdminFlag/admin-flag.component';

@Component({
  selector: 'app-food-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    StdButtonComponent,
    InputComponent,
    AdminFlagComponent,
  ],
  templateUrl: "./food-list.component.html",
  styleUrl: "./food-list.component.css"
  
})
export class FoodListComponent implements OnInit {
  protected foodService = inject(FoodService);
  protected loadingService = inject(LoadingService);

  foods: FoodDTO[] = [];
  filteredFoods: FoodDTO[] = [];
  searchTerm = '';
  expandedFoodId: number | null = null; // Controla qual food está expandido

  // Lista de nomes de macros para filtrar
  private macroNames = ['Proteína', 'Carboidrato', 'Gordura Total', 'Fibra Alimentar'];

  ngOnInit(): void {
    this.loadFoods();
  }

  loadFoods(): void {
    this.foodService.getAllFoods().subscribe({
      next: (foods) => {
        this.foods = foods;
        this.filteredFoods = foods;
      },
      error: (error) => {
        console.error('Erro ao carregar alimentos:', error);
      },
    });
  }

  onSearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredFoods = this.foods;
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredFoods = this.foods.filter((food) => food.name.toLowerCase().includes(term));
  }

  // Toggle para expandir/recolher nutrientes
  toggleNutrients(foodId: number): void {
    this.expandedFoodId = this.expandedFoodId === foodId ? null : foodId;
  }

  // Filtra apenas os nutrientes que são macros
  getMacroNutrients(food: FoodDTO): NutrientDTO[] {
    if (!food.nutrients) return [];
    return food.nutrients.filter(
      (n) =>
        this.macroNames.includes(n.name) || n.category === 'MACRO' || n.nutrientNumber === '208', // Energia/Calorias
    );
  }

  editFood(food: FoodDTO): void {
    if (this.foodService.canEditFood(food)) {
      console.log('Editar alimento:', food);
      // this.router.navigate(['/foods', food.id, 'edit']);
    }
  }

  deleteFood(food: FoodDTO): void {
    if (!this.foodService.canEditFood(food)) return;

    if (confirm(`Tem certeza que deseja excluir "${food.name}"?`)) {
      this.foodService.deleteFood(food.id).subscribe({
        next: () => {
          this.loadFoods();
        },
        error: (error) => {
          console.error('Erro ao excluir alimento:', error);
        },
      });
    }
  }
}
