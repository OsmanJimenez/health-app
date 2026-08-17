import { Injectable, inject } from '@angular/core';

import { SetNutritionGoalsCommand } from '@core/nutrition-goals/entities/nutrition-goal-set';

import { SUPABASE_CLIENT, TypedSupabaseClient } from '../../supabase/client/supabase-client';
import { SupabaseErrorMapper } from '../../supabase/errors/supabase-error.mapper';
import { NutritionGoalSetRecord } from '../dto/nutrition-goals.dto';
@Injectable()
export class SupabaseNutritionGoalsDatasource {
  private readonly client: TypedSupabaseClient = inject(SUPABASE_CLIENT);
  async getForDate(date: string): Promise<NutritionGoalSetRecord | null> {
    const { data, error } = await this.client
      .from('nutrition_goal_sets')
      .select('*,nutrition_goal_values(*)')
      .lte('effective_from', date)
      .or(`effective_to.is.null,effective_to.gte.${date}`)
      .limit(2);
    if (error) throw SupabaseErrorMapper.map(error, 'get nutrition goals for date');
    if (data.length > 1) throw new Error('Inconsistent nutrition goal periods');
    return data[0] ?? null;
  }
  async getCurrent(): Promise<NutritionGoalSetRecord | null> {
    const { data, error } = await this.client
      .from('nutrition_goal_sets')
      .select('*,nutrition_goal_values(*)')
      .is('effective_to', null)
      .maybeSingle();
    if (error) throw SupabaseErrorMapper.map(error, 'get current nutrition goals');
    return data;
  }
  async setCurrent(date: string, command: SetNutritionGoalsCommand): Promise<string> {
    const { data, error } = await this.client.rpc('set_nutrition_goals', {
      p_effective_from: date,
      p_energy_kcal: command.energyKcal,
      ...(command.protein === undefined ? {} : { p_protein: command.protein }),
      ...(command.carbohydrates === undefined ? {} : { p_carbohydrates: command.carbohydrates }),
      ...(command.fat === undefined ? {} : { p_fat: command.fat }),
      ...(command.fiber === undefined ? {} : { p_fiber: command.fiber }),
      ...(command.sugar === undefined ? {} : { p_sugar: command.sugar }),
      ...(command.sodium === undefined ? {} : { p_sodium: command.sodium }),
    });
    if (error) throw SupabaseErrorMapper.map(error, 'set nutrition goals');
    return data;
  }
}
