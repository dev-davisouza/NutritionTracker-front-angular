// ============================================
// DTOs de Autenticação - Match com sua API Java
// ============================================

/**
 * DTO para login de usuário
 * @see LoginDTO (Java)
 */
export interface LoginDTO {
  email: string;
  password: string;
}

/**
 * DTO para registro de novo usuário
 * @see UserRegisterDTO (Java)
 */
export interface UserRegisterDTO {
  email: string;
  username: string;
  password: string;
  fullName: string;
  birthDate?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  height?: number;
  weight?: number;
  activityLevel?:
    | 'SEDENTARY'
    | 'LIGHTLY_ACTIVE'
    | 'MODERATELY_ACTIVE'
    | 'VERY_ACTIVE'
    | 'EXTRA_ACTIVE';
  dailyCalorieGoal?: number;
  proteinGoal?: number;
  carbGoal?: number;
  fatGoal?: number;
}

/**
 * Resposta do servidor após login/registro
 * @see AuthController (Java)
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user: {
    id: number;
    email: string;
    username: string;
    role: 'USER' | 'ADMIN';
    fullName: string;
  };
}

/**
 * Request para refresh token
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Response do refresh token
 */
export interface RefreshTokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}
