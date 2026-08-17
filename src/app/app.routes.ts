import { Routes } from '@angular/router';

import {
  authGuard,
  guestGuard,
  passwordRecoveryGuard,
} from '@presentation/auth/guards/auth.guards';
import { customProductFormGuard } from '@presentation/custom-products/guards/custom-product-form.guard';
import {
  onboardingCompletedGuard,
  onboardingRequiredGuard,
} from '@presentation/profile/guards/profile.guards';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('@presentation/auth/pages/auth-splash-page.component').then(
        (m) => m.AuthSplashPageComponent,
      ),
  },
  {
    path: 'auth/login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('@presentation/auth/pages/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'auth/register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('@presentation/auth/pages/register-page.component').then(
        (m) => m.RegisterPageComponent,
      ),
  },
  {
    path: 'auth/check-email',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('@presentation/auth/pages/check-email-page.component').then(
        (m) => m.CheckEmailPageComponent,
      ),
  },
  {
    path: 'auth/forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('@presentation/auth/pages/forgot-password-page.component').then(
        (m) => m.ForgotPasswordPageComponent,
      ),
  },
  {
    path: 'auth/callback',
    loadComponent: () =>
      import('@presentation/auth/pages/auth-callback-page.component').then(
        (m) => m.AuthCallbackPageComponent,
      ),
  },
  {
    path: 'auth/reset-password',
    canActivate: [passwordRecoveryGuard],
    loadComponent: () =>
      import('@presentation/auth/pages/reset-password-page.component').then(
        (m) => m.ResetPasswordPageComponent,
      ),
  },
  {
    path: 'onboarding',
    canActivate: [authGuard, onboardingRequiredGuard],
    loadComponent: () =>
      import('@presentation/profile/pages/onboarding-page.component').then(
        (m) => m.OnboardingPageComponent,
      ),
  },
  {
    path: 'profile',
    pathMatch: 'full',
    redirectTo: 'app/profile',
  },
  {
    path: 'app',
    canActivate: [authGuard, onboardingCompletedGuard],
    loadComponent: () =>
      import('@presentation/shell/pages/authenticated-shell/authenticated-shell.component').then(
        (m) => m.AuthenticatedShellComponent,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      {
        path: 'profile',
        loadComponent: () =>
          import('@presentation/profile/pages/profile-page.component').then(
            (m) => m.ProfilePageComponent,
          ),
      },
      {
        path: 'profile/edit',
        loadComponent: () =>
          import('@presentation/profile/pages/onboarding-page.component').then(
            (m) => m.OnboardingPageComponent,
          ),
      },
      {
        path: 'diary/sections',
        loadComponent: () =>
          import('@presentation/diary/pages/meal-sections-page.component').then(
            (m) => m.MealSectionsPageComponent,
          ),
      },
      {
        path: 'diary',
        loadComponent: () =>
          import('@presentation/diary/pages/food-diary-page.component').then(
            (m) => m.FoodDiaryPageComponent,
          ),
      },
      {
        path: 'home',
        loadComponent: () =>
          import('@presentation/home/pages/food-home-page.component').then(
            (m) => m.FoodHomePageComponent,
          ),
      },
      {
        path: 'home/:date',
        loadComponent: () =>
          import('@presentation/home/pages/food-home-page.component').then(
            (m) => m.FoodHomePageComponent,
          ),
      },
      {
        path: 'diary/:date/add/:source/:productId',
        loadComponent: () =>
          import('@presentation/diary/pages/add-food-diary-entry-page.component').then(
            (m) => m.AddFoodDiaryEntryPageComponent,
          ),
      },
      {
        path: 'diary/:date/add',
        loadComponent: () =>
          import('@presentation/diary/pages/diary-product-picker-page.component').then(
            (m) => m.DiaryProductPickerPageComponent,
          ),
      },
      {
        path: 'diary/:date/entry/:entryId/edit',
        loadComponent: () =>
          import('@presentation/diary/pages/edit-food-diary-entry-page.component').then(
            (m) => m.EditFoodDiaryEntryPageComponent,
          ),
      },
      {
        path: 'diary/:date',
        loadComponent: () =>
          import('@presentation/diary/pages/food-diary-page.component').then(
            (m) => m.FoodDiaryPageComponent,
          ),
      },
      {
        path: 'profile/data',
        loadComponent: () =>
          import('@presentation/settings/pages/data-settings-page.component').then(
            (m) => m.DataSettingsPageComponent,
          ),
      },
      {
        path: 'profile/settings',
        loadComponent: () =>
          import('@presentation/settings/pages/settings-page.component').then(
            (m) => m.SettingsPageComponent,
          ),
      },
      {
        path: 'profile/privacy',
        loadComponent: () =>
          import('@presentation/settings/pages/privacy-page.component').then(
            (m) => m.PrivacyPageComponent,
          ),
      },
      {
        path: 'wellness/history',
        loadComponent: () =>
          import('@presentation/nutrition-history/pages/nutrition-history-page.component').then(
            (m) => m.NutritionHistoryPageComponent,
          ),
      },
      {
        path: 'wellness/progress',
        loadComponent: () =>
          import('@presentation/progress/pages/progress-page.component').then(
            (m) => m.ProgressPageComponent,
          ),
      },
      {
        path: 'wellness/recommendations/:nutrient',
        loadComponent: () =>
          import('@presentation/recommendations/pages/nutrient-recommendations-page.component').then(
            (m) => m.NutrientRecommendationsPageComponent,
          ),
      },
      {
        path: 'wellness/goals/edit',
        loadComponent: () =>
          import('@presentation/nutrition-goals/pages/nutrition-goals-form-page.component').then(
            (m) => m.NutritionGoalsFormPageComponent,
          ),
      },
      {
        path: 'wellness/goals',
        loadComponent: () =>
          import('@presentation/nutrition-goals/pages/nutrition-goals-page.component').then(
            (m) => m.NutritionGoalsPageComponent,
          ),
      },
      {
        path: 'wellness/nutrition',
        loadComponent: () =>
          import('@presentation/wellness/pages/nutrition/wellness-nutrition-page.component').then(
            (m) => m.WellnessNutritionPageComponent,
          ),
      },
      {
        path: 'wellness/hydration',
        loadComponent: () =>
          import('@presentation/wellness/pages/hydration/wellness-hydration-page.component').then(
            (m) => m.WellnessHydrationPageComponent,
          ),
      },
      {
        path: 'wellness/mood',
        loadComponent: () =>
          import('@presentation/wellness/pages/mood/wellness-mood-page.component').then(
            (m) => m.WellnessMoodPageComponent,
          ),
      },
      {
        path: 'wellness/weight',
        loadComponent: () =>
          import('@presentation/wellness/pages/weight/wellness-weight-page.component').then(
            (m) => m.WellnessWeightPageComponent,
          ),
      },
      {
        path: 'wellness/reminders',
        loadComponent: () =>
          import('@presentation/wellness/pages/reminders/wellness-reminders-page.component').then(
            (m) => m.WellnessRemindersPageComponent,
          ),
      },
      {
        path: 'wellness',
        loadComponent: () =>
          import('@presentation/wellness/pages/wellness-page.component').then(
            (m) => m.WellnessPageComponent,
          ),
      },
      {
        path: 'products/favorites',
        data: { kind: 'favorites' },
        loadComponent: () =>
          import('@presentation/products/pages/saved-products-page.component').then(
            (m) => m.SavedProductsPageComponent,
          ),
      },
      {
        path: 'products/recent',
        data: { kind: 'recent' },
        loadComponent: () =>
          import('@presentation/products/pages/saved-products-page.component').then(
            (m) => m.SavedProductsPageComponent,
          ),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('@presentation/products/pages/available-products-page.component').then(
            (m) => m.AvailableProductsPageComponent,
          ),
      },
      {
        path: 'products/catalog',
        loadComponent: () =>
          import('@presentation/catalog/pages/global-catalog-page.component').then(
            (m) => m.GlobalCatalogPageComponent,
          ),
      },
      {
        path: 'products/mine',
        loadComponent: () =>
          import('@presentation/custom-products/pages/my-products-page.component').then(
            (m) => m.MyProductsPageComponent,
          ),
      },
      {
        path: 'products/mine/new',
        canDeactivate: [customProductFormGuard],
        loadComponent: () =>
          import('@presentation/custom-products/pages/custom-product-form-page.component').then(
            (m) => m.CustomProductFormPageComponent,
          ),
      },
      {
        path: 'products/mine/:productId/edit',
        canDeactivate: [customProductFormGuard],
        loadComponent: () =>
          import('@presentation/custom-products/pages/custom-product-form-page.component').then(
            (m) => m.CustomProductFormPageComponent,
          ),
      },
      {
        path: 'products/mine/:productId',
        loadComponent: () =>
          import('@presentation/custom-products/pages/custom-product-detail-page.component').then(
            (m) => m.CustomProductDetailPageComponent,
          ),
      },
      {
        path: 'products/catalog/product/:productId',
        loadComponent: () =>
          import('@presentation/catalog/pages/global-product-detail-page.component').then(
            (m) => m.GlobalProductDetailPageComponent,
          ),
      },
      {
        path: 'settings/data',
        pathMatch: 'full',
        redirectTo: 'profile/data',
      },
      {
        path: 'settings',
        pathMatch: 'full',
        redirectTo: 'profile/settings',
      },
      {
        path: 'privacy',
        pathMatch: 'full',
        redirectTo: 'profile/privacy',
      },
      {
        path: 'history',
        pathMatch: 'full',
        redirectTo: 'wellness/history',
      },
      {
        path: 'progress',
        pathMatch: 'full',
        redirectTo: 'wellness/progress',
      },
      {
        path: 'recommendations/:nutrient',
        pathMatch: 'full',
        redirectTo: 'wellness/recommendations/:nutrient',
      },
      {
        path: 'goals/edit',
        pathMatch: 'full',
        redirectTo: 'wellness/goals/edit',
      },
      {
        path: 'goals',
        pathMatch: 'full',
        redirectTo: 'wellness/goals',
      },
      {
        path: 'catalog/product/:productId',
        pathMatch: 'full',
        redirectTo: 'products/catalog/product/:productId',
      },
      {
        path: 'catalog',
        pathMatch: 'full',
        redirectTo: 'products/catalog',
      },
    ],
  },
  {
    path: 'legal/:document',
    loadComponent: () =>
      import('@presentation/auth/pages/legal-page.component').then((m) => m.LegalPageComponent),
  },
  { path: '**', redirectTo: '' },
];
