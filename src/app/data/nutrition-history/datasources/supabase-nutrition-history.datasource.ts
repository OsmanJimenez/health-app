import { Injectable, inject } from '@angular/core';

import { LocalDateRange } from '@core/nutrition-history/entities/nutrition-history';

import { SUPABASE_CLIENT, TypedSupabaseClient } from '../../supabase/client/supabase-client';
import { SupabaseErrorMapper } from '../../supabase/errors/supabase-error.mapper';
import { DailyNutritionHistoryRow, GoalSetRecord } from '../dto/nutrition-history.dto';
@Injectable()
export class SupabaseNutritionHistoryDatasource {
  private readonly client: TypedSupabaseClient = inject(SUPABASE_CLIENT);
  async getDailyAggregates(range: LocalDateRange): Promise<readonly DailyNutritionHistoryRow[]> {
    const { data, error } = await this.client.rpc('get_daily_nutrition_history', {
      p_start_date: range.start,
      p_end_date: range.end,
    });
    if (error) throw SupabaseErrorMapper.map(error, 'get nutrition history');
    return data;
  }
  async getGoalSetsForRange(range: LocalDateRange): Promise<readonly GoalSetRecord[]> {
    const { data, error } = await this.client
      .from('nutrition_goal_sets')
      .select('*,nutrition_goal_values(*)')
      .lte('effective_from', range.end)
      .or(`effective_to.is.null,effective_to.gte.${range.start}`)
      .order('effective_from');
    if (error) throw SupabaseErrorMapper.map(error, 'get nutrition goals for history');
    return data;
  }
  async getEntriesForRange(range: LocalDateRange) {
    const { data, error } = await this.client
      .from('food_diary_entries')
      .select(
        'consumed_on,meal_type,product_name_snapshot,brand_name_snapshot,quantity,quantity_unit_snapshot,food_diary_entry_nutrients(nutrient_code,total_amount)',
      )
      .gte('consumed_on', range.start)
      .lte('consumed_on', range.end)
      .order('consumed_on')
      .order('created_at');
    if (error) throw SupabaseErrorMapper.map(error, 'get food entries for history export');
    return data;
  }
}
