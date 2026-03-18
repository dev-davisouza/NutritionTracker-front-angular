// src/app/features/meals/meal-form/meal-form.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MealService } from '@/app/core/services/api/meal.service';
import { FoodService } from '@/app/core/services/api/food.service';
import { AuthService } from '@/app/core/services/api/auth.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { FoodDTO } from '@/app/shared/models/food.interface';
import { CardComponent } from '@/app/shared/components/Card/card.component';
import { InputComponent } from '@/app/shared/components/Input/input.component';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { SubmitButtonComponent } from '@/app/shared/components/Button/SubmitButton/SubmitButton.component';

@Component({
  selector: 'app-meal-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    CardComponent,
    InputComponent,
    StdButtonComponent,
    SubmitButtonComponent,
  ],
  templateUrl: './meal-form.component.html',
})
export class MealFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private mealService = inject(MealService);
  private foodService = inject(FoodService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected loadingService = inject(LoadingService);

  mealForm: FormGroup;
  foods: FoodDTO[] = [];
  isEditing = false;
  mealId?: number;

  constructor() {
    const now = new Date();
    const localDateTime = now.toISOString().slice(0, 16);

    this.mealForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      type: ['BREAKFAST', Validators.required],
      consumedAt: [localDateTime, Validators.required],
      items: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    this.loadFoods();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing = true;
      this.mealId = +id;
      this.loadMeal();
    } else {
      // Adicionar um item vazio por padrão
      this.addItem();
    }
  }

  get items(): FormArray {
    return this.mealForm.get('items') as FormArray;
  }

  loadFoods(): void {
    this.foodService.getAllFoods().subscribe({
      next: (foods) => {
        this.foods = foods;
      },
      error: (error) => {
        console.error('Erro ao carregar alimentos:', error);
      },
    });
  }

  loadMeal(): void {
    if (!this.mealId) return;

    this.mealService.getMealById(this.mealId).subscribe({
      next: (meal) => {
        this.mealForm.patchValue({
          name: meal.name,
          description: meal.description,
          type: meal.type,
          consumedAt: meal.consumedAt.slice(0, 16),
        });

        if (meal.mealItems) {
          meal.mealItems.forEach((item) => {
            this.items.push(
              this.fb.group({
                foodId: [item.food.id, Validators.required],
                quantity: [item.quantity, [Validators.required, Validators.min(1)]],
                notes: [item.notes],
              }),
            );
          });
        }
      },
      error: (error) => {
        console.error('Erro ao carregar refeição:', error);
        this.router.navigate(['/meals']);
      },
    });
  }

  addItem(): void {
    this.items.push(
      this.fb.group({
        foodId: ['', Validators.required],
        quantity: ['', [Validators.required, Validators.min(1)]],
        notes: [''],
      }),
    );
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
  }

  getErrorMessage(field: string): string {
    const control = this.mealForm.get(field);
    if (control?.invalid && control?.touched) {
      if (field === 'name') return 'Nome é obrigatório (mínimo 3 caracteres)';
    }
    return '';
  }

  calculateTotalCalories(): number {
    let total = 0;
    this.items.controls.forEach((item) => {
      const foodId = item.get('foodId')?.value;
      const quantity = item.get('quantity')?.value;
      const food = this.foods.find((f) => f.id === foodId);
      if (food && quantity) {
        total += (food.kcal * quantity) / 100;
      }
    });
    return Math.round(total * 10) / 10;
  }

  calculateTotalProtein(): number {
    let total = 0;
    this.items.controls.forEach((item) => {
      const foodId = item.get('foodId')?.value;
      const quantity = item.get('quantity')?.value;
      const food = this.foods.find((f) => f.id === foodId);

      if (food && quantity && food.nutrients) {
        const proteinNutrient = food.nutrients.find(
          (n) => n.name === 'Proteína' || n.category === 'MACRO',
        );
        if (proteinNutrient?.amount) {
          total += (proteinNutrient.amount * quantity) / 100;
        }
      }
    });
    return Math.round(total * 10) / 10;
  }

  calculateTotalCarbs(): number {
    let total = 0;
    this.items.controls.forEach((item) => {
      const foodId = item.get('foodId')?.value;
      const quantity = item.get('quantity')?.value;
      const food = this.foods.find((f) => f.id === foodId);

      if (food && quantity && food.nutrients) {
        const carbNutrient = food.nutrients.find(
          (n) => n.name === 'Carboidrato' || n.name.includes('Carboidrato'),
        );
        if (carbNutrient?.amount) {
          total += (carbNutrient.amount * quantity) / 100;
        }
      }
    });
    return Math.round(total * 10) / 10;
  }

  calculateTotalFat(): number {
    let total = 0;
    this.items.controls.forEach((item) => {
      const foodId = item.get('foodId')?.value;
      const quantity = item.get('quantity')?.value;
      const food = this.foods.find((f) => f.id === foodId);

      if (food && quantity && food.nutrients) {
        const fatNutrient = food.nutrients.find(
          (n) => n.name === 'Gordura Total' || n.name.includes('Gordura'),
        );
        if (fatNutrient?.amount) {
          total += (fatNutrient.amount * quantity) / 100;
        }
      }
    });
    return Math.round(total * 10) / 10;
  }

  onSubmit(): void {
    if (this.mealForm.invalid) return;

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) return;

    const mealData = this.mealForm.value;

    // Garantir que consumedAt está no formato ISO
    if (mealData.consumedAt) {
      mealData.consumedAt = new Date(mealData.consumedAt).toISOString();
    }

    const request =
      this.isEditing && this.mealId
        ? this.mealService.updateMeal(this.mealId, mealData)
        : this.mealService.createMealForUser(user.id, mealData);

    request.subscribe({
      next: () => {
        this.router.navigate(['/meals']);
      },
      error: (error) => {
        console.error('Erro ao salvar refeição:', error);
      },
    });
  }

  isAdminFood(food: FoodDTO): boolean {
    return food.createdByRole === 'ADMIN';
  }
}
