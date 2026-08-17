import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent } from '@ionic/angular/standalone';

import { HealthPageScaffoldComponent } from '../../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSubpageHeaderComponent } from '../../../design-system/components/health-subpage-header/health-subpage-header.component';
import { ProductRecommendationsComponent } from '../../../recommendations/components/product-recommendations.component';

@Component({
  selector: 'app-wellness-nutrition-page',
  imports: [
    RouterLink,
    IonButton,
    IonContent,
    HealthPageScaffoldComponent,
    HealthSubpageHeaderComponent,
    ProductRecommendationsComponent,
  ],
  templateUrl: './wellness-nutrition-page.component.html',
  styleUrl: './wellness-nutrition-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WellnessNutritionPageComponent {}
