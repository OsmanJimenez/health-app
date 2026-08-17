import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon } from '@ionic/angular/standalone';

import {
  IsFavoriteProductUseCase,
  SetFavoriteProductUseCase,
} from '@core/saved-products/use-cases/saved-products.use-cases';
import { ProductId } from '@core/user/value-objects/ids';

import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { ProductFoodIconComponent } from '../../design-system/components/product-food-icon/product-food-icon.component';
import { ProductRecommendationsComponent } from '../../recommendations/components/product-recommendations.component';
import { GlobalProductDetailStore } from '../state/global-product-detail.store';

@Component({
  selector: 'app-global-product-detail-page',
  imports: [
    IonButton,
    IonContent,
    IonIcon,
    HealthPageScaffoldComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    ProductFoodIconComponent,
    ProductRecommendationsComponent,
    RouterLink,
  ],
  providers: [GlobalProductDetailStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './global-product-detail-page.component.html',
  styleUrl: './global-product-detail-page.component.scss',
})
export class GlobalProductDetailPageComponent implements OnInit, OnDestroy {
  readonly store = inject(GlobalProductDetailStore);
  private readonly route = inject(ActivatedRoute);
  private readonly isFavorite = inject(IsFavoriteProductUseCase);
  private readonly setFavorite = inject(SetFavoriteProductUseCase);
  readonly favorite = signal(false);
  primaryFailed = false;
  readonly today = this.localDate();
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('productId') ?? '';
    void this.store.load(id);
    if (id) void this.loadFavorite(id);
  }
  async toggleFavorite(id: string): Promise<void> {
    const next = !this.favorite();
    await this.setFavorite.execute({ productId: ProductId.create(id), source: 'global' }, next);
    this.favorite.set(next);
  }
  private async loadFavorite(id: string): Promise<void> {
    this.favorite.set(
      await this.isFavorite.execute({ productId: ProductId.create(id), source: 'global' }),
    );
  }
  ngOnDestroy(): void {
    this.store.clear();
  }
  private localDate(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
