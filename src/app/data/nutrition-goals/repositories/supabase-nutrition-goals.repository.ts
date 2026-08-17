import { Injectable, inject } from '@angular/core';

import { LocalDate } from '@core/common/types/date-utils';
import { SetNutritionGoalsCommand } from '@core/nutrition-goals/entities/nutrition-goal-set';
import { NutritionGoalsRepository } from '@core/nutrition-goals/repositories/nutrition-goals.repository';

import { SupabaseNutritionGoalsDatasource } from '../datasources/supabase-nutrition-goals.datasource';
import { NutritionGoalSetMapper } from '../mappers/nutrition-goal-set.mapper';
@Injectable()
export class SupabaseNutritionGoalsRepository extends NutritionGoalsRepository {
  private readonly datasource = inject(SupabaseNutritionGoalsDatasource);
  async getForDate(date: LocalDate) {
    const row = await this.datasource.getForDate(date);
    return row ? NutritionGoalSetMapper.toDomain(row) : null;
  }
  async getCurrent() {
    const row = await this.datasource.getCurrent();
    return row ? NutritionGoalSetMapper.toDomain(row) : null;
  }
  async setCurrent(date: LocalDate, command: SetNutritionGoalsCommand) {
    const id = await this.datasource.setCurrent(date, command);
    const row = await this.datasource.getCurrent();
    if (!row || row.id !== id) throw new Error('Saved nutrition goals unavailable');
    return NutritionGoalSetMapper.toDomain(row);
  }
}
