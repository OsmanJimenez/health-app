import { Injectable, inject } from '@angular/core';

import { toLocalDate } from '@core/common/types/date-utils';
import { LocalDateRange } from '@core/nutrition-history/entities/nutrition-history';
import { NutritionHistoryRepository } from '@core/nutrition-history/repositories/nutrition-history.repository';

import { NutritionGoalSetMapper } from '../../nutrition-goals/mappers/nutrition-goal-set.mapper';
import { SupabaseNutritionHistoryDatasource } from '../datasources/supabase-nutrition-history.datasource';
import { DailyNutritionAggregateMapper } from '../mappers/daily-nutrition-aggregate.mapper';
@Injectable()
export class SupabaseNutritionHistoryRepository extends NutritionHistoryRepository {
  private readonly datasource = inject(SupabaseNutritionHistoryDatasource);
  async getDailyNutritionHistory(range: LocalDateRange) {
    return (await this.datasource.getDailyAggregates(range)).map((row) =>
      DailyNutritionAggregateMapper.toDomain(row),
    );
  }
  async getGoalsForRange(range: LocalDateRange) {
    return (await this.datasource.getGoalSetsForRange(range)).map((row) =>
      NutritionGoalSetMapper.toDomain(row),
    );
  }
  async getEntriesForRange(range: LocalDateRange) {
    return (await this.datasource.getEntriesForRange(range)).map((row) => ({
      date: toLocalDate(row.consumed_on),
      mealType: row.meal_type,
      productName: row.product_name_snapshot,
      brandName: row.brand_name_snapshot ?? undefined,
      quantity: row.quantity,
      quantityUnit: row.quantity_unit_snapshot,
      energyKcal: row.food_diary_entry_nutrients.find((item) => item.nutrient_code === 'energyKcal')
        ?.total_amount,
    }));
  }
}
