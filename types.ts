export interface Ingredient {
  id: string;
  name: string;
  kcal: number; // per 100g
  protein: number; // per 100g
  fat: number; // per 100g
  carbs: number; // per 100g
}

export interface ProductItem {
  ingredientId: string;
  weight: number; // in grams
}

export interface Product {
  id: string;
  name: string;
  description: string;
  items: ProductItem[];
  createdAt: number;
  lastModified: number;
}

export interface CalculatedNutrition {
  totalWeight: number;
  totalKcal: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
  per100g: {
    kcal: number;
    protein: number;
    fat: number;
    carbs: number;
  }
}

export type ViewState = 'constructor' | 'ingredients' | 'products' | 'data';