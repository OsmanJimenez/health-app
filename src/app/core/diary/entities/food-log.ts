import { NutrientCode, NutrientUnit } from '../../catalog/entities/nutrition';
import { ProductSource } from '../../catalog/entities/product';
import { LocalDate } from '../../common/types/date-utils';
import { MeasurementUnit } from '../../common/types/units';
import { FoodDiaryEntryId, ProductId, UserId } from '../../user/value-objects/ids';

export type MealType = string;
export const MEAL_TYPES: readonly MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];
export interface MealSection {
  readonly id: string;
  readonly mealType: MealType;
  readonly name: string;
  readonly sortOrder: number;
  readonly active: boolean;
}
export type ConsumptionQuantityMode = 'referenceAmount' | 'servingCount';

export interface NutritionReferenceSnapshot {
  readonly value: number;
  readonly unit: MeasurementUnit;
}
export interface ServingSnapshot {
  readonly servingId?: string;
  readonly label: string;
  readonly equivalentValue: number;
  readonly equivalentUnit: MeasurementUnit;
}
export interface FoodDiaryNutrientSnapshot {
  readonly nutrientCode: NutrientCode;
  readonly unit: NutrientUnit;
  readonly amountPerReference: number;
  readonly totalAmount: number;
}
export interface FoodDiaryEntry {
  readonly id: FoodDiaryEntryId;
  readonly userId: UserId;
  readonly consumedOn: LocalDate;
  readonly mealType: MealType;
  readonly productId?: ProductId;
  readonly productSource: ProductSource;
  readonly productName: string;
  readonly brandName?: string;
  readonly categoryName: string;
  readonly quantityMode: ConsumptionQuantityMode;
  readonly quantity: number;
  readonly quantityUnit: MeasurementUnit;
  readonly calculationFactor: number;
  readonly nutritionReference: NutritionReferenceSnapshot;
  readonly selectedServing?: ServingSnapshot;
  readonly nutrients: readonly FoodDiaryNutrientSnapshot[];
  readonly createdAt: string;
  readonly updatedAt: string;
}
export interface NutritionTotals {
  readonly energyKcal: number;
  readonly protein?: number;
  readonly carbohydrates?: number;
  readonly fat?: number;
  readonly fiber?: number;
  readonly sugar?: number;
  readonly sodium?: number;
  readonly coverage: Readonly<Record<NutrientCode, NutritionDataCoverage>>;
}
export type NutritionDataCoverage = 'complete' | 'partial' | 'unavailable';
export interface FoodDiaryMeal {
  readonly type: MealType;
  readonly entries: readonly FoodDiaryEntry[];
  readonly totals: NutritionTotals;
}
export interface FoodDiaryDay {
  readonly date: LocalDate;
  readonly entryCount?: number;
  readonly meals: readonly FoodDiaryMeal[];
  readonly totals: NutritionTotals;
}
