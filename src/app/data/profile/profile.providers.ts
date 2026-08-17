import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { Clock } from '@core/common/contracts/clock';
import {
  CompleteOnboardingUseCase,
  CreateUserProfileUseCase,
  GetOnboardingStatusUseCase,
  GetUserPreferencesUseCase,
  GetUserProfileUseCase,
  SaveAccentPaletteUseCase,
  SaveDashboardPreferencesUseCase,
  SaveThemePreferenceUseCase,
  UpdateUserProfileUseCase,
} from '@core/profile/use-cases/profile.use-cases';

import {
  SupabaseUserPreferencesDatasource,
  SupabaseUserPreferencesRepository,
  SupabaseUserProfileDatasource,
  SupabaseUserProfileRepository,
} from './profile.data';
class SystemClock implements Clock {
  now(): string {
    return new Date().toISOString();
  }
}
export function provideProfileData(): EnvironmentProviders {
  const profile = (
    factory: (repo: SupabaseUserProfileRepository, clock: SystemClock) => object,
  ) => ({ useFactory: factory, deps: [SupabaseUserProfileRepository, SystemClock] });
  return makeEnvironmentProviders([
    SystemClock,
    SupabaseUserProfileDatasource,
    SupabaseUserPreferencesDatasource,
    SupabaseUserProfileRepository,
    SupabaseUserPreferencesRepository,
    {
      provide: GetUserProfileUseCase,
      useFactory: (repo: SupabaseUserProfileRepository) => new GetUserProfileUseCase(repo),
      deps: [SupabaseUserProfileRepository],
    },
    {
      provide: GetOnboardingStatusUseCase,
      useFactory: (repo: SupabaseUserProfileRepository) => new GetOnboardingStatusUseCase(repo),
      deps: [SupabaseUserProfileRepository],
    },
    {
      provide: CreateUserProfileUseCase,
      useFactory: (
        repo: SupabaseUserProfileRepository,
        prefs: SupabaseUserPreferencesRepository,
        clock: SystemClock,
      ) => new CreateUserProfileUseCase(repo, prefs, clock),
      deps: [SupabaseUserProfileRepository, SupabaseUserPreferencesRepository, SystemClock],
    },
    {
      provide: UpdateUserProfileUseCase,
      ...profile((repo, clock) => new UpdateUserProfileUseCase(repo, clock)),
    },
    {
      provide: CompleteOnboardingUseCase,
      ...profile((repo, clock) => new CompleteOnboardingUseCase(repo, clock)),
    },
    {
      provide: GetUserPreferencesUseCase,
      useFactory: (repo: SupabaseUserPreferencesRepository) => new GetUserPreferencesUseCase(repo),
      deps: [SupabaseUserPreferencesRepository],
    },
    {
      provide: SaveThemePreferenceUseCase,
      useFactory: (repo: SupabaseUserPreferencesRepository, clock: SystemClock) =>
        new SaveThemePreferenceUseCase(repo, clock),
      deps: [SupabaseUserPreferencesRepository, SystemClock],
    },
    {
      provide: SaveAccentPaletteUseCase,
      useFactory: (repo: SupabaseUserPreferencesRepository, clock: SystemClock) =>
        new SaveAccentPaletteUseCase(repo, clock),
      deps: [SupabaseUserPreferencesRepository, SystemClock],
    },
    {
      provide: SaveDashboardPreferencesUseCase,
      useFactory: (repo: SupabaseUserPreferencesRepository, clock: SystemClock) =>
        new SaveDashboardPreferencesUseCase(repo, clock),
      deps: [SupabaseUserPreferencesRepository, SystemClock],
    },
  ]);
}
