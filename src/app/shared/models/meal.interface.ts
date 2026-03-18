// ============================================
// DTOs de Refeições - Match com sua API Java
// ============================================

import { FoodDTO } from './food.interface';
import { UserDTO } from './user.interface';

/**
 * Tipo de refeição
 * @see MealType (Java)
 */
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK' | 'PRE_WORKOUT' | 'POST_WORKOUT';

/**
 * DTO para criação de refeição
 * @see MealCreateDTO (Java)
 */
export interface MealCreateDTO {
  name: string;
  description?: string;
  type: MealType;
  consumedAt?: string; // ISO datetime
  items?: MealItemCreateDTO[];
}

/**
 * DTO para criação de item de refeição
 * @see MealCreateDTO.MealItemCreateDTO (Java)
 */
export interface MealItemCreateDTO {
  foodId: number;
  quantity: number; // em gramas
  notes?: string;
}

/**
 * DTO para resposta de refeição
 * @see MealDTO (Java)
 */
export interface MealDTO {
  id: number;
  name: string;
  description?: string;
  consumedAt: string;
  type: MealType;
  user?: UserDTO;
  mealItems?: MealItemDTO[];
  totalCalories?: number;
  totalProtein?: number;
  totalCarb?: number;
  totalFat?: number;
}

/**
 * DTO para item de refeição
 * @see MealItemDTO (Java)
 */
export interface MealItemDTO {
  id: number;
  food: FoodDTO;
  quantity: number;
  notes?: string;
  addedAt: string;
}
