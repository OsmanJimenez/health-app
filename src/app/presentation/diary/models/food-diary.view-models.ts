export interface NutritionTotalsViewModel {
  readonly energy: string;
  readonly protein?: string;
  readonly carbohydrates?: string;
  readonly fat?: string;
}
export interface FoodDiaryEntryViewModel {
  readonly id: string;
  readonly name: string;
  readonly sourceLabel: string;
  readonly brandName?: string;
  readonly quantityLabel: string;
  readonly energyLabel: string;
  readonly macrosLabel: string;
}
export interface FoodDiaryMealViewModel {
  readonly type: string;
  readonly label: string;
  readonly energyLabel: string;
  readonly entries: readonly FoodDiaryEntryViewModel[];
}
export interface FoodDiaryDayViewModel {
  readonly date: string;
  readonly dateLabel: string;
  readonly totals: NutritionTotalsViewModel;
  readonly meals: readonly FoodDiaryMealViewModel[];
  readonly empty: boolean;
}
