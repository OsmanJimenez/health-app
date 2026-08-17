import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular/standalone';

import {
  IsFavoriteProductUseCase,
  SetFavoriteProductUseCase,
} from '@core/saved-products/use-cases/saved-products.use-cases';
import { ProductId } from '@core/user/value-objects/ids';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { ProductFoodIconComponent } from '../../design-system/components/product-food-icon/product-food-icon.component';
import { ConfirmationService } from '../../design-system/services/confirmation.service';
import { ProductRecommendationsComponent } from '../../recommendations/components/product-recommendations.component';
import { CustomProductDetailStore } from '../state/custom-product-detail.store';

@Component({
  selector: 'app-custom-product-detail-page',
  imports: [
    IonContent,
    IonIcon,
    HealthButtonComponent,
    HealthPageScaffoldComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    ProductFoodIconComponent,
    ProductRecommendationsComponent,
  ],
  providers: [CustomProductDetailStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custom-product-detail-page.component.html',
  styleUrl: './custom-product-detail-page.component.scss',
})
export class CustomProductDetailPageComponent implements OnInit, OnDestroy {
  readonly store = inject(CustomProductDetailStore);
  private readonly route = inject(ActivatedRoute);
  private readonly confirmation = inject(ConfirmationService);
  private readonly router = inject(Router);
  private readonly isFavorite = inject(IsFavoriteProductUseCase);
  private readonly setFavorite = inject(SetFavoriteProductUseCase);
  readonly favorite = signal(false);
  imageFailed = false;
  readonly today = this.localDate();
  edit(id: string): void {
    void this.router.navigate(['/app/products/mine', id, 'edit']);
  }
  addToDiary(id: string): void {
    void this.router.navigate(['/app/diary', this.today, 'add', 'custom', id]);
  }
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('productId') ?? '';
    void this.store.load(id);
    if (id) void this.loadFavorite(id);
  }
  async toggleFavorite(id: string): Promise<void> {
    const next = !this.favorite();
    await this.setFavorite.execute({ productId: ProductId.create(id), source: 'custom' }, next);
    this.favorite.set(next);
  }
  private async loadFavorite(id: string): Promise<void> {
    this.favorite.set(
      await this.isFavorite.execute({ productId: ProductId.create(id), source: 'custom' }),
    );
  }
  ngOnDestroy() {
    this.store.clear();
  }
  async remove(): Promise<void> {
    const confirmed = await this.confirmation.confirm({
      title: '¿Eliminar este producto?',
      description:
        'El producto dejará de aparecer en tus búsquedas y registros nuevos. Tus referencias históricas se conservarán.',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (confirmed) void this.deactivateAndLeave();
  }
  private async deactivateAndLeave(): Promise<void> {
    if (await this.store.deactivate()) await this.router.navigateByUrl('/app/products/mine');
  }
  private localDate(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
