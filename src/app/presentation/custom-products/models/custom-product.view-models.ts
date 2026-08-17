import { MeasurementUnit } from '@core/common/types/units';

export interface CustomProductListItemViewModel {
  readonly id: string;
  readonly name: string;
  readonly brandName?: string;
  readonly categoryName: string;
  readonly categoryIconKey?: string;
  readonly imageUrl?: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly caloriesLabel: string;
  readonly referenceLabel: string;
}
export interface CustomServingFormViewModel {
  readonly label: string;
  readonly value: number;
  readonly unit: MeasurementUnit;
  readonly isDefault: boolean;
}
export interface CustomNutritionFormViewModel {
  readonly referenceValue: number;
  readonly referenceUnit: MeasurementUnit;
  readonly energyKcal: number;
  readonly protein?: number;
  readonly carbohydrates?: number;
  readonly fat?: number;
  readonly fiber?: number;
  readonly sugar?: number;
  readonly sodium?: number;
}
export interface CustomProductFormViewModel {
  readonly id?: string;
  readonly name: string;
  readonly description?: string;
  readonly categoryId: string;
  readonly customBrandName?: string;
  readonly barcode?: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly nutrition: CustomNutritionFormViewModel;
  readonly servings: readonly CustomServingFormViewModel[];
  readonly imageUrl?: string;
}
export interface CustomProductDetailViewModel {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly brandName?: string;
  readonly categoryName: string;
  readonly imageUrl?: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly barcode?: string;
  readonly referenceLabel: string;
  readonly nutrients: readonly { label: string; value: string }[];
  readonly servings: readonly { label: string; equivalent: string; isDefault: boolean }[];
  readonly updatedAtLabel: string;
}
export interface CustomProductPresentationError {
  readonly message: string;
}
