import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular/standalone';

import { NutrientCode } from '@core/catalog/entities/nutrition';
import { ProductSource } from '@core/catalog/entities/product';
import {
  ProductRecommendation,
  RecommendProductsUseCase,
} from '@core/catalog/use-cases/product.use-cases';
import { ProductId } from '@core/user/value-objects/ids';

import { AuthStore } from '../../auth/state/auth.store';
import { ProductFoodIconComponent } from '../../design-system/components/product-food-icon/product-food-icon.component';

@Component({
  selector: 'app-product-recommendations',
  imports: [IonButton, IonIcon, ProductFoodIconComponent, RouterLink],
  templateUrl: './product-recommendations.component.html',
  styleUrl: './product-recommendations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductRecommendationsComponent implements OnChanges {
  @Input() nutrient: NutrientCode | null = null;
  @Input() productId: string | null = null;
  @Input() productSource: ProductSource | null = null;
  @Input() title = 'Alimentos recomendados';
  @Input() description = 'Opciones de tu catálogo ordenadas por su aporte nutricional.';
  @Input() limit = 6;
  @Input() preference: 'high' | 'low' = 'high';
  private readonly recommender = inject(RecommendProductsUseCase);
  private readonly auth = inject(AuthStore);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly items = signal<readonly ProductRecommendation[]>([]);

  ngOnChanges(): void {
    void this.load();
  }

  detailRoute(item: ProductRecommendation): readonly string[] {
    return item.reference.source === 'custom'
      ? ['/app/products/mine', item.reference.productId.value]
      : ['/app/products/catalog/product', item.reference.productId.value];
  }

  private async load(): Promise<void> {
    const user = this.auth.user();
    if (!user || (!this.nutrient && !(this.productId && this.productSource))) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      this.items.set(
        this.nutrient
          ? await this.recommender.forNutrient(user.id, this.nutrient, this.limit, this.preference)
          : await this.recommender.similarTo(
              user.id,
              {
                productId: ProductId.create(this.productId!),
                source: this.productSource!,
              },
              this.limit,
            ),
      );
    } catch {
      this.error.set('No pudimos calcular las recomendaciones en este momento.');
    } finally {
      this.loading.set(false);
    }
  }
}
