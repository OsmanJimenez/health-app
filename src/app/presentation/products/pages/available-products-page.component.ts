import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InfiniteScrollCustomEvent, RefresherCustomEvent } from '@ionic/angular';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';

import { ProductSourceFilter } from '@core/catalog/entities/product';

import { HealthActionTileComponent } from '../../design-system/components/health-action-tile/health-action-tile.component';
import { HealthChipComponent } from '../../design-system/components/health-chip/health-chip.component';
import { HealthHeroHeaderComponent } from '../../design-system/components/health-hero-header/health-hero-header.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSectionHeaderComponent } from '../../design-system/components/health-section-header/health-section-header.component';
import { HealthSegmentedControlComponent } from '../../design-system/components/health-segmented-control/health-segmented-control.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { AvailableProductCardComponent } from '../components/available-product-card.component';
import { AvailableProductsStore } from '../state/available-products.store';

@Component({
  selector: 'app-available-products-page',
  imports: [
    FormsModule,
    RouterLink,
    IonButton,
    IonContent,
    IonIcon,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonRefresher,
    IonRefresherContent,
    HealthChipComponent,
    HealthActionTileComponent,
    HealthHeroHeaderComponent,
    HealthPageScaffoldComponent,
    HealthSectionHeaderComponent,
    HealthSegmentedControlComponent,
    HealthStateComponent,
    HealthTextFieldComponent,
    AvailableProductCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './available-products-page.component.html',
  styleUrl: './available-products-page.component.scss',
})
export class AvailableProductsPageComponent {
  readonly store = inject(AvailableProductsStore);
  private readonly router = inject(Router);
  readonly sources: readonly { value: ProductSourceFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'global', label: 'Globales' },
    { value: 'custom', label: 'Mis productos' },
  ];
  readonly quickLinks = [
    {
      route: '/app/products/favorites',
      icon: 'heart-outline',
      title: 'Favoritos',
      description: 'Productos guardados',
    },
    {
      route: '/app/products/recent',
      icon: 'hourglass-outline',
      title: 'Recientes',
      description: 'Usados en el diario',
    },
    {
      route: '/app/products/mine',
      icon: 'nutrition-outline',
      title: 'Mis productos',
      description: 'Gestionar personales',
    },
  ] as const;
  sourceChanged(value: string): void {
    if (value === 'all' || value === 'global' || value === 'custom') {
      this.store.setSourceFilter(value);
    }
  }
  resultLabel(): string {
    const count = this.store.products().length;
    return `${count} ${count === 1 ? 'producto mostrado' : 'productos mostrados'}`;
  }
  ionViewWillEnter(): void {
    void this.store.initialize();
  }
  open(route: string): void {
    void this.router.navigateByUrl(route);
  }
  createFromSearch(): void {
    const name = this.store.query().trim();
    void this.router.navigate(['/app/products/mine/new'], {
      queryParams: name ? { name } : undefined,
    });
  }
  async more(event: InfiniteScrollCustomEvent) {
    await this.store.loadMore();
    await event.target.complete();
  }
  async refresh(event: RefresherCustomEvent) {
    await this.store.refresh();
    await event.target.complete();
  }
}
