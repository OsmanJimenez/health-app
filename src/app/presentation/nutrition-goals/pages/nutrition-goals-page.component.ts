import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon } from '@ionic/angular/standalone';

import { HealthMetricCardComponent } from '../../design-system/components/health-metric-card/health-metric-card.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { NutritionGoalsStore } from '../state/nutrition-goals.store';
@Component({
  selector: 'app-nutrition-goals-page',
  imports: [
    RouterLink,
    IonButton,
    IonContent,
    IonIcon,
    HealthMetricCardComponent,
    HealthPageScaffoldComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nutrition-goals-page.component.html',
  styleUrl: './nutrition-goals-page.component.scss',
})
export class NutritionGoalsPageComponent {
  readonly store = inject(NutritionGoalsStore);
  ionViewWillEnter(): void {
    void this.store.loadCurrent();
  }
}
