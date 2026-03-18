// ============================================
// DTOs de Progresso - Match com sua API Java
// ============================================

import { MealDTO } from './meal.interface';
import { UserDTO } from './user.interface';

/**
 * Tipo de meta
 * @see GoalType (Java)
 */
export type GoalType =
  | 'WEIGHT_LOSS'
  | 'WEIGHT_GAIN'
  | 'MAINTENANCE'
  | 'MUSCLE_GAIN'
  | 'BODY_RECOMP';

/**
 * DTO para log diário
 * @see DailyLogDTO (Java)
 */
export interface DailyLogDTO {
  id: number;
  logDate: string;
  user?: UserDTO;
  weight: number;
  meals?: MealDTO[];
  totalCaloriesConsumed?: number;
  totalProteinConsumed?: number;
  totalCarbConsumed?: number;
  totalFatConsumed?: number;
  waterIntake?: number;
  notes?: string;
  calorieDifference?: number;
  proteinDifference?: number;
}

/**
 * DTO para criação de log diário
 */
export interface DailyLogCreateDTO {
  logDate: string;
  weight: number;
  waterIntake?: number;
  notes?: string;
}

/**
 * Entidade Goal (simplificada)
 * @see Goal (Java)
 */
export interface Goal {
  id: number;
  startDate: string;
  targetDate?: string;
  startingWeight: number;
  targetWeight: number;
  type: GoalType;
  weeklyLossGoal: number;
  isActive: boolean;
  notes?: string;
  currentProgress?: number;
}

/**
 * DTO para resumo de progresso
 * @see SummaryDTO (Java)
 */
export interface SummaryDTO {
  startDate: string;
  endDate: string;
  startingWeight: number;
  currentWeight: number;
  weightChange: number;
  averageDailyCalories: number;
  averageDailyMacros: {
    protein: number;
    carb: number;
    fat: number;
  };
  daysTracked: number;
  totalMeals: number;
  averageWaterIntake: number;
  goalProgress?: GoalProgressDTO;
}

/**
 * DTO para progresso da meta
 * @see SummaryDTO.GoalProgressDTO (Java)
 */
export interface GoalProgressDTO {
  goalType: GoalType;
  targetWeight: number;
  currentWeight: number;
  weightToLose: number;
  progress: number;
  progressPercentage: number;
  estimatedDaysRemaining: number;
  isAchieved: boolean;
}
