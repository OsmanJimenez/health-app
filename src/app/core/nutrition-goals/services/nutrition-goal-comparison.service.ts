import { NutrientCode, NutrientUnit } from '../../catalog/entities/nutrition';
import { FoodDiaryDay, NutritionDataCoverage } from '../../diary/entities/food-log';
import { NutritionGoalComparisonType, NutritionGoalSet } from '../entities/nutrition-goal-set';
export interface NutritionGoalComparison {
  readonly nutrientCode: NutrientCode;
  readonly comparisonType: NutritionGoalComparisonType;
  readonly consumedAmount?: number;
  readonly targetAmount: number;
  readonly unit: NutrientUnit;
  readonly difference?: number;
  readonly progressRatio?: number;
  readonly state: 'below' | 'equal' | 'above' | 'unknown';
  readonly coverage: NutritionDataCoverage;
}
export class NutritionGoalComparisonService {
  compare(day: FoodDiaryDay, goals: NutritionGoalSet): readonly NutritionGoalComparison[] {
    return goals.values.map((goal) => {
      const consumed = day.totals[goal.nutrientCode];
      const coverage = day.totals.coverage[goal.nutrientCode];
      const noEntries =
        day.entryCount !== undefined
          ? day.entryCount === 0
          : day.meals.every((meal) => !meal.entries.length);
      const comparableConsumed = consumed ?? (noEntries ? 0 : undefined);
      if (comparableConsumed === undefined || coverage === 'unavailable')
        return {
          ...goal,
          consumedAmount: undefined,
          difference: undefined,
          progressRatio: undefined,
          state: 'unknown' as const,
          coverage,
        };
      const state =
        comparableConsumed < goal.targetAmount
          ? 'below'
          : comparableConsumed === goal.targetAmount
            ? 'equal'
            : 'above';
      return {
        nutrientCode: goal.nutrientCode,
        comparisonType: goal.comparisonType,
        consumedAmount: comparableConsumed,
        targetAmount: goal.targetAmount,
        unit: goal.unit,
        difference: coverage === 'complete' ? comparableConsumed - goal.targetAmount : undefined,
        progressRatio: comparableConsumed / goal.targetAmount,
        state,
        coverage,
      };
    });
  }
}
