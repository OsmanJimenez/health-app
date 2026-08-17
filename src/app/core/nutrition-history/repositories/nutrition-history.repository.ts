import { NutritionGoalSet } from '../../nutrition-goals/entities/nutrition-goal-set';
import {
  DailyNutritionAggregate,
  LocalDateRange,
  NutritionHistoryEntryExport,
} from '../entities/nutrition-history';
export abstract class NutritionHistoryRepository {
  abstract getDailyNutritionHistory(
    range: LocalDateRange,
  ): Promise<readonly DailyNutritionAggregate[]>;
  abstract getGoalsForRange(range: LocalDateRange): Promise<readonly NutritionGoalSet[]>;
  abstract getEntriesForRange(
    range: LocalDateRange,
  ): Promise<readonly NutritionHistoryEntryExport[]>;
}
