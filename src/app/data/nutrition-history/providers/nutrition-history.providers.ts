import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { LocalDateProvider } from '@core/diary/use-cases/food-log.use-cases';
import { NutritionGoalComparisonService } from '@core/nutrition-goals/services/nutrition-goal-comparison.service';
import { NutritionHistoryRepository } from '@core/nutrition-history/repositories/nutrition-history.repository';
import { NutritionHistoryAggregationService } from '@core/nutrition-history/services/nutrition-history-aggregation.service';
import {
  GetNutritionHistoryEntriesUseCase,
  GetNutritionHistoryUseCase,
  GetNutritionTrendUseCase,
  ResolveNutritionHistoryPresetUseCase,
} from '@core/nutrition-history/use-cases/nutrition-history.use-cases';

import { SupabaseNutritionHistoryDatasource } from '../datasources/supabase-nutrition-history.datasource';
import { SupabaseNutritionHistoryRepository } from '../repositories/supabase-nutrition-history.repository';
export function provideNutritionHistoryData(): EnvironmentProviders {
  return makeEnvironmentProviders([
    SupabaseNutritionHistoryDatasource,
    SupabaseNutritionHistoryRepository,
    { provide: NutritionHistoryRepository, useExisting: SupabaseNutritionHistoryRepository },
    {
      provide: NutritionHistoryAggregationService,
      useFactory: (c: NutritionGoalComparisonService) => new NutritionHistoryAggregationService(c),
      deps: [NutritionGoalComparisonService],
    },
    {
      provide: ResolveNutritionHistoryPresetUseCase,
      useFactory: (d: LocalDateProvider) => new ResolveNutritionHistoryPresetUseCase(d),
      deps: [LocalDateProvider],
    },
    {
      provide: GetNutritionHistoryUseCase,
      useFactory: (
        r: NutritionHistoryRepository,
        a: NutritionHistoryAggregationService,
        d: LocalDateProvider,
      ) => new GetNutritionHistoryUseCase(r, a, d),
      deps: [NutritionHistoryRepository, NutritionHistoryAggregationService, LocalDateProvider],
    },
    {
      provide: GetNutritionHistoryEntriesUseCase,
      useFactory: (r: NutritionHistoryRepository) => new GetNutritionHistoryEntriesUseCase(r),
      deps: [NutritionHistoryRepository],
    },
    {
      provide: GetNutritionTrendUseCase,
      useFactory: (a: NutritionHistoryAggregationService) => new GetNutritionTrendUseCase(a),
      deps: [NutritionHistoryAggregationService],
    },
  ]);
}
