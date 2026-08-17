export interface NutritionGoalValueViewModel {
  readonly code: string;
  readonly label: string;
  readonly amount: string;
  readonly comparisonLabel: string;
}
export interface NutritionGoalSetViewModel {
  readonly effectiveLabel: string;
  readonly values: readonly NutritionGoalValueViewModel[];
}
export interface NutritionGoalComparisonViewModel {
  readonly code: string;
  readonly label: string;
  readonly consumedLabel: string;
  readonly targetLabel: string;
  readonly differenceLabel?: string;
  readonly coverageLabel?: string;
  readonly percentageLabel?: string;
  readonly visualRatio: number;
}
