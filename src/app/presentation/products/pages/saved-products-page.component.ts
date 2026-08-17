import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { GetSavedProductsUseCase } from '@core/saved-products/use-cases/saved-products.use-cases';

import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { AvailableProductCardComponent } from '../components/available-product-card.component';
import { AvailableProductListItemViewModelMapper } from '../mappers/available-product-view-model.mapper';
import { AvailableProductListItemViewModel } from '../models/available-product.view-models';

@Component({
  selector: 'app-saved-products-page',
  imports: [
    IonContent,
    HealthPageScaffoldComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    AvailableProductCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './saved-products-page.component.html',
  styleUrl: './saved-products-page.component.scss',
})
export class SavedProductsPageComponent {
  private readonly getSaved = inject(GetSavedProductsUseCase);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly kind = this.route.snapshot.data['kind'] === 'recent' ? 'recent' : 'favorites';
  readonly title = this.kind === 'recent' ? 'Productos recientes' : 'Productos favoritos';
  readonly description =
    this.kind === 'recent'
      ? 'Productos agregados recientemente al diario.'
      : 'Tus productos guardados para encontrarlos rápidamente.';
  readonly emptyTitle =
    this.kind === 'recent' ? 'Aún no hay productos recientes' : 'Aún no tienes favoritos';
  readonly status = signal<'loading' | 'loaded' | 'error'>('loading');
  readonly products = signal<readonly AvailableProductListItemViewModel[]>([]);
  constructor() {
    void this.load();
  }
  async load(): Promise<void> {
    this.status.set('loading');
    try {
      const result = await this.getSaved.execute(this.kind);
      this.products.set(result.map((item) => AvailableProductListItemViewModelMapper.map(item)));
      this.status.set('loaded');
    } catch {
      this.status.set('error');
    }
  }
  open(route: string): void {
    void this.router.navigateByUrl(route);
  }
}
