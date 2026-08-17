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

import { HealthChipComponent } from '../../design-system/components/health-chip/health-chip.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthRouteTabsComponent } from '../../design-system/components/health-route-tabs/health-route-tabs.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { CustomProductCardComponent } from '../components/custom-product-card.component';
import { MyProductsStore } from '../state/my-products.store';

@Component({
  selector: 'app-my-products-page',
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
    HealthPageScaffoldComponent,
    HealthRouteTabsComponent,
    HealthChipComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
    CustomProductCardComponent,
  ],
  providers: [MyProductsStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './my-products-page.component.html',
  styleUrl: './my-products-page.component.scss',
})
export class MyProductsPageComponent {
  readonly catalogTabs = [
    { value: 'global', label: 'Productos globales', route: '/app/products/catalog' },
    { value: 'mine', label: 'Mis productos', route: '/app/products/mine' },
  ] as const;
  readonly store = inject(MyProductsStore);
  private readonly router = inject(Router);
  ionViewWillEnter(): void {
    void this.store.initialize();
  }
  open(id: string): void {
    void this.router.navigate(['/app/products/mine', id]);
  }
  create(): void {
    void this.router.navigateByUrl('/app/products/mine/new');
  }
  async more(e: InfiniteScrollCustomEvent) {
    await this.store.loadMore();
    await e.target.complete();
  }
  async refresh(e: RefresherCustomEvent) {
    await this.store.refresh();
    await e.target.complete();
  }
}
