import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { NutrientCode } from '@core/catalog/entities/nutrition';

import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { ProductRecommendationsComponent } from '../components/product-recommendations.component';

@Component({
  selector: 'app-nutrient-recommendations-page',
  imports: [
    IonContent,
    HealthPageScaffoldComponent,
    HealthSubpageHeaderComponent,
    ProductRecommendationsComponent,
  ],
  templateUrl: './nutrient-recommendations-page.component.html',
  styleUrl: './nutrient-recommendations-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NutrientRecommendationsPageComponent {
  private readonly route = inject(ActivatedRoute);
  readonly nutrient = computed(() => this.valid(this.route.snapshot.paramMap.get('nutrient')));
  readonly label = computed(
    () =>
      ({
        energyKcal: 'energía',
        protein: 'proteína',
        carbohydrates: 'carbohidratos',
        fat: 'grasas',
        fiber: 'fibra',
        sugar: 'azúcar',
        sodium: 'sodio',
      })[this.nutrient()],
  );
  readonly isMaximum = computed(() => ['sugar', 'sodium'].includes(this.nutrient()));
  private valid(value: string | null): NutrientCode {
    return ['energyKcal', 'protein', 'carbohydrates', 'fat', 'fiber', 'sugar', 'sodium'].includes(
      value ?? '',
    )
      ? (value as NutrientCode)
      : 'protein';
  }
}
