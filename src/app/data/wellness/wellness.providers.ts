import { Provider } from '@angular/core';

import { WellnessRepository } from '@core/wellness/repositories/wellness.repository';
import {
  GetWellnessHistoryUseCase,
  GetWellnessUseCase,
  RemoveWellnessReminderUseCase,
  SaveDailyWellnessUseCase,
  SaveWellnessReminderUseCase,
} from '@core/wellness/use-cases/wellness.use-cases';

import { SupabaseWellnessRepository } from './wellness.data';

export function provideWellnessData(): Provider[] {
  return [
    SupabaseWellnessRepository,
    { provide: WellnessRepository, useExisting: SupabaseWellnessRepository },
    {
      provide: GetWellnessUseCase,
      useFactory: (repo: WellnessRepository) => new GetWellnessUseCase(repo),
      deps: [WellnessRepository],
    },
    {
      provide: GetWellnessHistoryUseCase,
      useFactory: (repo: WellnessRepository) => new GetWellnessHistoryUseCase(repo),
      deps: [WellnessRepository],
    },
    {
      provide: SaveDailyWellnessUseCase,
      useFactory: (repo: WellnessRepository) => new SaveDailyWellnessUseCase(repo),
      deps: [WellnessRepository],
    },
    {
      provide: SaveWellnessReminderUseCase,
      useFactory: (repo: WellnessRepository) => new SaveWellnessReminderUseCase(repo),
      deps: [WellnessRepository],
    },
    {
      provide: RemoveWellnessReminderUseCase,
      useFactory: (repo: WellnessRepository) => new RemoveWellnessReminderUseCase(repo),
      deps: [WellnessRepository],
    },
  ];
}
