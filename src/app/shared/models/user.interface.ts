// ============================================
// DTOs de Usuário - Match com sua API Java
// ============================================

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type ActivityLevel =
  | 'SEDENTARY'
  | 'LIGHTLY_ACTIVE'
  | 'MODERATELY_ACTIVE'
  | 'VERY_ACTIVE'
  | 'EXTRA_ACTIVE';
export type Role = 'USER' | 'ADMIN';

/**
 * DTO para resposta de usuário
 * @see UserDTO (Java)
 */
export interface UserDTO {
  id: number;
  email: string;
  username: string;
  fullName: string;
  birthDate?: string;
  gender?: Gender;
  height?: number;
  weight?: number;
  activityLevel?: ActivityLevel;
  dailyCalorieGoal?: number;
  proteinGoal?: number;
  carbGoal?: number;
  fatGoal?: number;
  isActive: boolean;
  role: Role;
  createdAt: string;
  updatedAt?: string;
}

/**
 * DTO para atualização de usuário
 */
export interface UserUpdateDTO {
  email?: string;
  username?: string;
  fullName?: string;
  birthDate?: string;
  gender?: Gender;
  height?: number;
  weight?: number;
  activityLevel?: ActivityLevel;
  password?: string;
}
