import { ApplicationConfig, provideAppInitializer, inject } from '@angular/core';
import {
  PreloadAllModules,
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';

import { provideSupabaseAuth } from '@data/auth/providers/auth.providers';
import { provideDiaryData } from '@data/diary/providers/diary.providers';
import { provideNutritionGoalsData } from '@data/nutrition-goals/providers/nutrition-goals.providers';
import { provideNutritionHistoryData } from '@data/nutrition-history/providers/nutrition-history.providers';
import { provideProfileData } from '@data/profile/profile.providers';
import { provideSavedProductsData } from '@data/saved-products/saved-products.providers';
import { provideSupabaseData } from '@data/supabase/providers/supabase-data.providers';
import { provideWellnessData } from '@data/wellness/wellness.providers';
import { environment } from '@env/environment';
import { AuthDeepLinkService } from '@presentation/auth/services/auth-deep-link.service';
import { AuthStore } from '@presentation/auth/state/auth.store';
import { ThemeService } from '@presentation/design-system/theme/theme.service';
import { ProfileStore } from '@presentation/profile/state/profile.store';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideSupabaseData(environment.supabase),
    provideDiaryData(),
    provideNutritionGoalsData(),
    provideNutritionHistoryData(),
    provideSavedProductsData(),
    provideWellnessData(),
    provideSupabaseAuth(),
    provideProfileData(),
    AuthStore,
    ProfileStore,
    provideAppInitializer(() => void inject(ThemeService)),
    provideAppInitializer(() => inject(AuthStore).initialize()),
    AuthDeepLinkService,
    provideAppInitializer(() => inject(AuthDeepLinkService).initialize()),
  ],
};
