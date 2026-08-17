import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { GetProductByReferenceUseCase } from '@core/catalog/use-cases/product.use-cases';
import { toLocalDate } from '@core/common/types/date-utils';
import { FoodDiaryRepository } from '@core/diary/repositories/food-log.repository';
import { MealSectionsRepository } from '@core/diary/repositories/meal-sections.repository';
import {
  DailyNutritionSummaryCalculator,
  NutritionQuantityCalculator,
} from '@core/diary/services/daily-nutrition-summary-calculator';
import {
  CalculateFoodDiaryPreviewUseCase,
  CreateFoodDiaryEntryUseCase,
  DeleteFoodDiaryEntryUseCase,
  GetFoodDiaryDayUseCase,
  GetFoodDiaryEntryUseCase,
  LocalDateProvider,
  UpdateFoodDiaryEntryUseCase,
} from '@core/diary/use-cases/food-log.use-cases';
import {
  GetMealSectionsUseCase,
  SaveMealSectionUseCase,
} from '@core/diary/use-cases/meal-sections.use-cases';

import { SupabaseFoodDiaryDatasource } from '../datasources/supabase-food-diary.datasource';
import { SupabaseFoodDiaryRepository } from '../repositories/supabase-food-diary.repository';
import { SupabaseMealSectionsRepository } from '../repositories/supabase-meal-sections.repository';

class BrowserLocalDateProvider extends LocalDateProvider {
  today() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return toLocalDate(`${year}-${month}-${day}`);
  }
}

export function provideDiaryData(): EnvironmentProviders {
  return makeEnvironmentProviders([
    SupabaseFoodDiaryDatasource,
    SupabaseFoodDiaryRepository,
    SupabaseMealSectionsRepository,
    { provide: MealSectionsRepository, useExisting: SupabaseMealSectionsRepository },
    {
      provide: GetMealSectionsUseCase,
      useFactory: (repo: MealSectionsRepository) => new GetMealSectionsUseCase(repo),
      deps: [MealSectionsRepository],
    },
    {
      provide: SaveMealSectionUseCase,
      useFactory: (repo: MealSectionsRepository) => new SaveMealSectionUseCase(repo),
      deps: [MealSectionsRepository],
    },
    BrowserLocalDateProvider,
    DailyNutritionSummaryCalculator,
    NutritionQuantityCalculator,
    { provide: FoodDiaryRepository, useExisting: SupabaseFoodDiaryRepository },
    { provide: LocalDateProvider, useExisting: BrowserLocalDateProvider },
    {
      provide: GetFoodDiaryDayUseCase,
      useFactory: (
        repository: FoodDiaryRepository,
        dates: LocalDateProvider,
        totals: DailyNutritionSummaryCalculator,
      ) => new GetFoodDiaryDayUseCase(repository, dates, totals),
      deps: [FoodDiaryRepository, LocalDateProvider, DailyNutritionSummaryCalculator],
    },
    {
      provide: CreateFoodDiaryEntryUseCase,
      useFactory: (repository: FoodDiaryRepository, dates: LocalDateProvider) =>
        new CreateFoodDiaryEntryUseCase(repository, dates),
      deps: [FoodDiaryRepository, LocalDateProvider],
    },
    {
      provide: UpdateFoodDiaryEntryUseCase,
      useFactory: (repository: FoodDiaryRepository, dates: LocalDateProvider) =>
        new UpdateFoodDiaryEntryUseCase(repository, dates),
      deps: [FoodDiaryRepository, LocalDateProvider],
    },
    {
      provide: DeleteFoodDiaryEntryUseCase,
      useFactory: (repository: FoodDiaryRepository) => new DeleteFoodDiaryEntryUseCase(repository),
      deps: [FoodDiaryRepository],
    },
    {
      provide: GetFoodDiaryEntryUseCase,
      useFactory: (repository: FoodDiaryRepository) => new GetFoodDiaryEntryUseCase(repository),
      deps: [FoodDiaryRepository],
    },
    {
      provide: CalculateFoodDiaryPreviewUseCase,
      useFactory: (
        products: GetProductByReferenceUseCase,
        calculator: NutritionQuantityCalculator,
      ) => new CalculateFoodDiaryPreviewUseCase(products, calculator),
      deps: [GetProductByReferenceUseCase, NutritionQuantityCalculator],
    },
  ]);
}
