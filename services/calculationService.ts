import { Ingredient, ProductItem, CalculatedNutrition } from '../types';

export const calculateNutrition = (
  items: ProductItem[],
  ingredientsMap: Map<string, Ingredient>
): CalculatedNutrition => {
  let totalWeight = 0;
  let totalKcal = 0;
  let totalProtein = 0;
  let totalFat = 0;
  let totalCarbs = 0;

  items.forEach((item) => {
    const ingredient = ingredientsMap.get(item.ingredientId);
    if (!ingredient) return;

    // Weight of this item
    totalWeight += item.weight;

    // Nutrition for this item: (Value per 100g / 100) * weight
    const factor = item.weight / 100;

    totalKcal += ingredient.kcal * factor;
    totalProtein += ingredient.protein * factor;
    totalFat += ingredient.fat * factor;
    totalCarbs += ingredient.carbs * factor;
  });

  // Avoid division by zero
  const safeWeight = totalWeight > 0 ? totalWeight : 1;

  return {
    totalWeight,
    totalKcal,
    totalProtein,
    totalFat,
    totalCarbs,
    per100g: {
      kcal: (totalKcal / safeWeight) * 100,
      protein: (totalProtein / safeWeight) * 100,
      fat: (totalFat / safeWeight) * 100,
      carbs: (totalCarbs / safeWeight) * 100,
    }
  };
};