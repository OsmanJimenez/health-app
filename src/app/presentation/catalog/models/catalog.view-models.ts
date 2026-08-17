export interface CategoryFilterViewModel {
  readonly id: string | null;
  readonly label: string;
  readonly iconKey?: string;
}
export interface GlobalProductListItemViewModel {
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
  readonly verificationLabel: string;
  readonly isVerified: boolean;
}
export interface NutrientDisplayViewModel {
  readonly label: string;
  readonly value: string;
}
export interface ServingDisplayViewModel {
  readonly label: string;
  readonly equivalentLabel: string;
  readonly isDefault: boolean;
}
export interface GlobalProductDetailViewModel {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly brandName?: string;
  readonly categoryName: string;
  readonly barcode?: string;
  readonly primaryImageUrl?: string;
  readonly additionalImageUrls: readonly string[];
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly referenceLabel: string;
  readonly nutrients: readonly NutrientDisplayViewModel[];
  readonly servings: readonly ServingDisplayViewModel[];
  readonly verificationLabel: string;
  readonly verificationDescription: string;
  readonly updatedAtLabel: string;
}
export interface CatalogPresentationError {
  readonly message: string;
}
