import { NutrientCode } from '@core/catalog/entities/nutrition';
import { toLocalDate } from '@core/common/types/date-utils';
import {
  DailyNutritionAggregate,
  NutritionAggregateMetric,
} from '@core/nutrition-history/entities/nutrition-history';

import { DailyNutritionHistoryRow } from '../dto/nutrition-history.dto';
export class DailyNutritionAggregateMapper {
  static toDomain(row: DailyNutritionHistoryRow): DailyNutritionAggregate {
    const metric = (total: number | null, informed: number): NutritionAggregateMetric => {
      if (informed < 0 || informed > row.entry_count)
        throw new Error('Invalid nutrition history coverage');
      return {
        totalAmount: informed ? (total ?? 0) : undefined,
        informedEntryCount: informed,
        totalEntryCount: row.entry_count,
      };
    };
    const metrics: Readonly<Record<NutrientCode, NutritionAggregateMetric>> = {
      energyKcal: metric(row.energy_total, row.energy_informed_entry_count),
      protein: metric(row.protein_total, row.protein_informed_entry_count),
      carbohydrates: metric(row.carbohydrates_total, row.carbohydrates_informed_entry_count),
      fat: metric(row.fat_total, row.fat_informed_entry_count),
      fiber: metric(row.fiber_total, row.fiber_informed_entry_count),
      sugar: metric(row.sugar_total, row.sugar_informed_entry_count),
      sodium: metric(row.sodium_total, row.sodium_informed_entry_count),
    };
    return { date: toLocalDate(row.consumed_on), entryCount: row.entry_count, metrics };
  }
}
