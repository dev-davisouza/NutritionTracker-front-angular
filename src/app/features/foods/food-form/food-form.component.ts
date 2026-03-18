// src/app/features/foods/food-form/food-form.component.ts
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FoodService } from '@/app/core/services/api/food.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { ToastService } from '@/app/core/services/toast.service';
import { CardComponent } from '@/app/shared/components/Card/card.component';
import { InputComponent } from '@/app/shared/components/Input/input.component';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { SubmitButtonComponent } from '@/app/shared/components/Button/SubmitButton/SubmitButton.component';
import { NutrientService } from '@/app/core/services/api/nutrient.service';
import { NutrientDTO } from '@/app/shared/models/food.interface';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-food-form',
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
  templateUrl:"./food-form.component.html"
})
export class FoodFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private foodService = inject(FoodService);
  private nutrientService = inject(NutrientService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastService = inject(ToastService);
  protected loadingService = inject(LoadingService);

  foodForm: FormGroup;
  isEditing = false;
  foodId?: number;

  availableNutrients: NutrientDTO[] = [];
  nutrientMap: Map<number, NutrientDTO> = new Map();

  private subscriptions: Subscription[] = []; // Para gerenciar todas as subscriptions

  // IDs dos macronutrientes principais (baseado nos IDs da API)
  private macroIds = {
    protein: 1, // Proteína
    carbs: 2, // Carboidrato
    fat: 3, // Gordura Total
    fiber: 4, // Fibra Alimentar
  };

  constructor() {
    this.foodForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      kcal: ['', [Validators.required, Validators.min(0)]],
      protein: [''],
      carbs: [''],
      fat: [''],
      fiber: [''],
      otherNutrients: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    // Carrega nutrientes primeiro - usando loadingService global
    this.loadNutrients();
  }

  ngOnDestroy(): void {
    // Cancelar todas as subscriptions ao sair do componente
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions = [];
  }

  get otherNutrients() {
    return this.foodForm.get('otherNutrients') as FormArray;
  }

  loadNutrients(): void {
    // O loadingService já vai mostrar loading via interceptor
    // Mas podemos garantir que ele mostre mesmo sem requisição HTTP
    this.loadingService.show();

    const sub = this.nutrientService.getAllNutrients().subscribe({
      next: (nutrients) => {
        this.availableNutrients = nutrients.filter(
          (n) =>
            n.id !== this.macroIds.protein &&
            n.id !== this.macroIds.carbs &&
            n.id !== this.macroIds.fat &&
            n.id !== this.macroIds.fiber,
        );

        // Criar mapa para fácil acesso
        nutrients.forEach((n) => this.nutrientMap.set(n.id, n));

        // Depois de carregar nutrientes, verifica se precisa carregar alimento
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
          this.isEditing = true;
          this.foodId = +id;
          this.loadFood();
        } else {
          // Se não for edição, esconde o loading
          this.loadingService.hide();
        }
      },
      error: (error) => {
        console.error('Erro ao carregar nutrientes:', error);
        this.toastService.error('Erro ao carregar lista de nutrientes');
        this.loadingService.hide(); // ✅ CRÍTICO: esconde loading em caso de erro
      },
    });

    this.subscriptions.push(sub);
  }

  loadFood(): void {
    if (!this.foodId) return;

    // loadingService já está ativo, não precisa chamar show() novamente

    const sub = this.foodService.getFoodById(this.foodId).subscribe({
      next: (food) => {
        // Separar macros dos outros nutrientes
        const macros: any = {};
        const otherNutrients: any[] = [];

        food.nutrients?.forEach((nutrient) => {
          if (nutrient.id === this.macroIds.protein) {
            macros.protein = nutrient.amount;
          } else if (nutrient.id === this.macroIds.carbs) {
            macros.carbs = nutrient.amount;
          } else if (nutrient.id === this.macroIds.fat) {
            macros.fat = nutrient.amount;
          } else if (nutrient.id === this.macroIds.fiber) {
            macros.fiber = nutrient.amount;
          } else {
            otherNutrients.push({
              nutrientId: nutrient.id,
              amount: nutrient.amount,
            });
          }
        });

        this.foodForm.patchValue({
          name: food.name,
          kcal: food.kcal,
          protein: macros.protein || '',
          carbs: macros.carbs || '',
          fat: macros.fat || '',
          fiber: macros.fiber || '',
        });

        // Limpar e adicionar outros nutrientes
        while (this.otherNutrients.length) {
          this.otherNutrients.removeAt(0);
        }

        otherNutrients.forEach((n) => {
          this.otherNutrients.push(
            this.fb.group({
              nutrientId: [n.nutrientId, Validators.required],
              amount: [n.amount, [Validators.required, Validators.min(0)]],
            }),
          );
        });

        this.loadingService.hide(); // ✅ Esconde loading após carregar tudo
      },
      error: (error) => {
        console.error('Erro ao carregar alimento:', error);
        this.toastService.error('Erro ao carregar alimento');
        this.loadingService.hide(); // ✅ CRÍTICO: esconde loading em caso de erro
        this.router.navigate(['/foods']);
      },
    });

    this.subscriptions.push(sub);
  }

  addNutrientFromSelect(selectElement: HTMLSelectElement): void {
    const nutrientId = Number(selectElement.value);
    if (!nutrientId) {
      this.toastService.warning('Selecione um nutriente');
      return;
    }

    // Verificar se já não foi adicionado
    const exists = this.otherNutrients.controls.some(
      (group) => group.get('nutrientId')?.value === nutrientId,
    );

    if (exists) {
      this.toastService.warning('Este nutriente já foi adicionado');
      return;
    }

    this.otherNutrients.push(
      this.fb.group({
        nutrientId: [nutrientId, Validators.required],
        amount: ['', [Validators.required, Validators.min(0)]],
      }),
    );

    // Resetar select
    selectElement.value = '';
  }

  removeOtherNutrient(index: number): void {
    this.otherNutrients.removeAt(index);
  }

  getNutrientName(nutrientId: number): string {
    return this.nutrientMap.get(nutrientId)?.name || 'Desconhecido';
  }

  getNutrientUnit(nutrientId: number): string {
    return this.nutrientMap.get(nutrientId)?.unit || '';
  }

  getErrorMessage(field: string): string {
    const control = this.foodForm.get(field);
    if (control?.invalid && control?.touched) {
      if (field === 'name') return 'Nome é obrigatório (mínimo 2 caracteres)';
      if (field === 'kcal') return 'Calorias devem ser um número positivo';
    }
    return '';
  }

  onSubmit(): void {
    if (this.foodForm.invalid) {
      this.toastService.warning('Preencha todos os campos obrigatórios');
      return;
    }

    const formValue = this.foodForm.value;

    // Construir objeto de nutrientes no formato esperado pela API
    const nutrients: Record<number, number> = {};

    // Adicionar macros se tiverem valores
    if (formValue.protein) nutrients[this.macroIds.protein] = formValue.protein;
    if (formValue.carbs) nutrients[this.macroIds.carbs] = formValue.carbs;
    if (formValue.fat) nutrients[this.macroIds.fat] = formValue.fat;
    if (formValue.fiber) nutrients[this.macroIds.fiber] = formValue.fiber;

    // Adicionar outros nutrientes
    formValue.otherNutrients.forEach((n: any) => {
      if (n.amount) {
        nutrients[n.nutrientId] = n.amount;
      }
    });

    const foodData = {
      name: formValue.name,
      kcal: formValue.kcal,
      nutrients: nutrients,
    };

    // loadingService já vai mostrar loading via interceptor
    const request =
      this.isEditing && this.foodId
        ? this.foodService.updateFood(this.foodId, foodData)
        : this.foodService.createFood(foodData);

    const sub = request.subscribe({
      next: () => {
        this.toastService.success(
          `Alimento ${this.isEditing ? 'atualizado' : 'criado'} com sucesso!`,
        );
        this.router.navigate(['/foods']);
      },
      error: (error) => {
        console.error('Erro ao salvar alimento:', error);
        this.toastService.error('Erro ao salvar alimento');
        // loadingService.hide() é chamado automaticamente pelo interceptor em caso de erro
      },
    });

    this.subscriptions.push(sub);
  }
}
