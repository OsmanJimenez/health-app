export interface AvailableProductListItemViewModel {
  readonly key: string;
  readonly id: string;
  readonly source: 'global' | 'custom';
  readonly name: string;
  readonly brandName?: string;
  readonly categoryName: string;
  readonly imageUrl?: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly caloriesLabel: string;
  readonly referenceLabel: string;
  readonly sourceLabel: string;
  readonly isVerified?: boolean;
  readonly verificationLabel?: string;
  readonly detailRoute: string;
}
export interface ProductSearchPresentationError {
  readonly message: string;
}
