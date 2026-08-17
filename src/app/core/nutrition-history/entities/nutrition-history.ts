import { NutrientCode } from '../../catalog/entities/nutrition';
import { LocalDate } from '../../common/types/date-utils';
import {
  FoodDiaryDay,
  NutritionDataCoverage,
  NutritionTotals,
} from '../../diary/entities/food-log';
import { NutritionGoalSet } from '../../nutrition-goals/entities/nutrition-goal-set';
import { NutritionGoalComparison } from '../../nutrition-goals/services/nutrition-goal-comparison.service';

export type NutritionHistoryPreset =
  'last7Days' | 'last30Days' | 'last90Days' | 'currentMonth' | 'previousMonth' | 'custom';
export interface LocalDateRange {
  readonly start: LocalDate;
  readonly end: LocalDate;
}
export interface NutritionAggregateMetric {
  readonly totalAmount?: number;
  readonly informedEntryCount: number;
  readonly totalEntryCount: number;
}
export interface DailyNutritionAggregate {
  readonly date: LocalDate;
  readonly entryCount: number;
  readonly metrics: Readonly<Record<NutrientCode, NutritionAggregateMetric>>;
}
export interface DailyNutritionHistoryPoint extends FoodDiaryDay {
  readonly hasEntries: boolean;
  readonly entryCount: number;
  readonly goals?: NutritionGoalSet;
  readonly comparisons: readonly NutritionGoalComparison[];
}
export interface NutritionGoalAdherenceSummary {
  readonly nutrientCode: NutrientCode;
  readonly comparableDayCount: number;
  readonly completeCoverageDayCount: number;
  readonly partialCoverageDayCount: number;
  readonly unavailableDayCount: number;
  readonly belowDayCount: number;
  readonly equalDayCount: number;
  readonly aboveDayCount: number;
}
export interface NutritionHistorySummary {
  readonly calendarDayCount: number;
  readonly loggedDayCount: number;
  readonly emptyDayCount: number;
  readonly totalEntryCount: number;
  readonly totals: NutritionTotals;
  readonly calendarDailyAverages: NutritionTotals;
  readonly registeredDailyAverages: NutritionTotals;
  readonly goalAdherence: readonly NutritionGoalAdherenceSummary[];
  readonly coverage: Readonly<Record<NutrientCode, NutritionDataCoverage>>;
}
export interface NutritionHistoryPeriod {
  readonly range: LocalDateRange;
  readonly days: readonly DailyNutritionHistoryPoint[];
  readonly summary: NutritionHistorySummary;
}
export interface NutritionHistoryEntryExport {
  readonly date: LocalDate;
  readonly mealType: string;
  readonly productName: string;
  readonly brandName?: string;
  readonly quantity: number;
  readonly quantityUnit: string;
  readonly energyKcal?: number;
}
export type NutritionTrendDirection = 'increasing' | 'stable' | 'decreasing' | 'insufficientData';
export interface NutritionTrend {
  readonly nutrientCode: NutrientCode;
  readonly direction: NutritionTrendDirection;
  readonly firstPeriodAverage?: number;
  readonly secondPeriodAverage?: number;
  readonly absoluteChange?: number;
  readonly percentageChange?: number;
}
export interface NutritionMetricRangeSummary {
  readonly minimumRecorded?: number;
  readonly minimumDate?: LocalDate;
  readonly maximumRecorded?: number;
  readonly maximumDate?: LocalDate;
}
