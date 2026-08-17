import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { LocalDateProvider } from '@core/diary/use-cases/food-log.use-cases';
import { NutritionGoalsRepository } from '@core/nutrition-goals/repositories/nutrition-goals.repository';
import { NutritionGoalComparisonService } from '@core/nutrition-goals/services/nutrition-goal-comparison.service';
import {
  CompareDiaryWithNutritionGoalsUseCase,
  GetCurrentNutritionGoalsUseCase,
  GetNutritionGoalsForDateUseCase,
  SetNutritionGoalsUseCase,
} from '@core/nutrition-goals/use-cases/nutrition-goals.use-cases';

import { SupabaseNutritionGoalsDatasource } from '../datasources/supabase-nutrition-goals.datasource';
import { SupabaseNutritionGoalsRepository } from '../repositories/supabase-nutrition-goals.repository';
export function provideNutritionGoalsData(): EnvironmentProviders {
  return makeEnvironmentProviders([
    SupabaseNutritionGoalsDatasource,
    SupabaseNutritionGoalsRepository,
    NutritionGoalComparisonService,
    { provide: NutritionGoalsRepository, useExisting: SupabaseNutritionGoalsRepository },
    {
      provide: GetCurrentNutritionGoalsUseCase,
      useFactory: (r: NutritionGoalsRepository) => new GetCurrentNutritionGoalsUseCase(r),
      deps: [NutritionGoalsRepository],
    },
    {
      provide: GetNutritionGoalsForDateUseCase,
      useFactory: (r: NutritionGoalsRepository) => new GetNutritionGoalsForDateUseCase(r),
      deps: [NutritionGoalsRepository],
    },
    {
      provide: SetNutritionGoalsUseCase,
      useFactory: (r: NutritionGoalsRepository, d: LocalDateProvider) =>
        new SetNutritionGoalsUseCase(r, d),
      deps: [NutritionGoalsRepository, LocalDateProvider],
    },
    {
      provide: CompareDiaryWithNutritionGoalsUseCase,
      useFactory: (s: NutritionGoalComparisonService) =>
        new CompareDiaryWithNutritionGoalsUseCase(s),
      deps: [NutritionGoalComparisonService],
    },
  ]);
}
