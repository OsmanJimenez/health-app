import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonFooter,
  IonIcon,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
} from '@ionic/angular/standalone';

import { FoodDiaryStore } from '../../../diary/state/food-diary.store';
import { FoodHomeStore } from '../../../home/state/food-home.store';
import { NutritionGoalsStore } from '../../../nutrition-goals/state/nutrition-goals.store';
import { NutritionHistoryStore } from '../../../nutrition-history/state/nutrition-history.store';
import { AvailableProductsStore } from '../../../products/state/available-products.store';

@Component({
  selector: 'app-authenticated-shell',
  imports: [
    IonFooter,
    IonIcon,
    IonRouterOutlet,
    IonTabBar,
    IonTabButton,
    RouterLink,
    RouterLinkActive,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    AvailableProductsStore,
    FoodDiaryStore,
    FoodHomeStore,
    NutritionGoalsStore,
    NutritionHistoryStore,
  ],
  templateUrl: './authenticated-shell.component.html',
  styleUrl: './authenticated-shell.component.scss',
})
export class AuthenticatedShellComponent {}
