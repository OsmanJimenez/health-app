import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { InfiniteScrollCustomEvent, RefresherCustomEvent } from '@ionic/angular';
import {
  IonContent,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';

import { HealthChipComponent } from '../../design-system/components/health-chip/health-chip.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthRouteTabsComponent } from '../../design-system/components/health-route-tabs/health-route-tabs.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { GlobalProductCardComponent } from '../components/global-product-card.component';
import { GlobalCatalogStore } from '../state/global-catalog.store';

@Component({
  selector: 'app-global-catalog-page',
  imports: [
    FormsModule,
    IonContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonRefresher,
    IonRefresherContent,
    HealthPageScaffoldComponent,
    HealthRouteTabsComponent,
    HealthChipComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
    GlobalProductCardComponent,
  ],
  providers: [GlobalCatalogStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './global-catalog-page.component.html',
  styleUrl: './global-catalog-page.component.scss',
})
export class GlobalCatalogPageComponent implements OnInit {
  readonly catalogTabs = [
    { value: 'global', label: 'Productos globales', route: '/app/products/catalog' },
    { value: 'mine', label: 'Mis productos', route: '/app/products/mine' },
  ] as const;
  readonly store = inject(GlobalCatalogStore);
  private readonly router = inject(Router);
  ngOnInit(): void {
    void this.store.initialize();
  }
  open(id: string): void {
    void this.router.navigate(['/app/products/catalog/product', id]);
  }
  async more(event: InfiniteScrollCustomEvent): Promise<void> {
    await this.store.loadMore();
    await event.target.complete();
  }
  async refresh(event: RefresherCustomEvent): Promise<void> {
    await this.store.refresh();
    await event.target.complete();
  }
}
