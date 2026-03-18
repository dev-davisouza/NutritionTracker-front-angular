// ============================================
// DTOs de Alimentos - Match com sua API Java
// ============================================

/**
 * DTO para criação de alimento
 * @see FoodCreateDTO (Java)
 */
export interface FoodCreateDTO {
  name: string;
  kcal: number;
  nutrients?: Record<number, number>; // nutrientId -> amount
}

/**
 * DTO para resposta de alimento
 * @see FoodDTO (Java)
 */
export interface FoodDTO {
  id: number;
  name: string;
  kcal: number;
  createdAt?: string;
  updatedAt?: string;
  createdByRole?: 'ADMIN' | 'USER'; // ✅ NOVO CAMPO
  createdByUserId?: number; // ✅ NOVO CAMPO
  nutrients?: NutrientDTO[];
}

/* export interface FoodNutrientDTO {
  id: string; // Ex: "203" para Proteína
  name: string; // Ex: "Proteína"
  amount: number; // Quantidade
  unitName: string; // Ex: "G", "MG", "UG"
  category?: string; // MACRO, MINERAL, VITAMIN, LIPID, ENERGY
}
 */
/**
 * DTO de nutriente
 * @see NutrientDTO (Java)
 */
export interface NutrientDTO {
  id: number;
  nutrientNumber: string;
  name: string;
  unit: 'g' | 'mg' | 'mcg' | 'kcal' | '%';
  category: 'MACRO' | 'MINERAL' | 'VITAMINA' | 'FITONUTRIENTE' | 'DROGA';
  description?: string;
  amount?: number;
}
