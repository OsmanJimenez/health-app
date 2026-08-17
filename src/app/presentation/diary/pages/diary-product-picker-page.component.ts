import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  InfiniteScrollCustomEvent,
} from '@ionic/angular/standalone';

import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { AvailableProductCardComponent } from '../../products/components/available-product-card.component';
import { AvailableProductListItemViewModel } from '../../products/models/available-product.view-models';
import { AvailableProductsStore } from '../../products/state/available-products.store';

@Component({
  selector: 'app-diary-product-picker-page',
  imports: [
    FormsModule,
    IonContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    HealthPageScaffoldComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    AvailableProductCardComponent,
    HealthTextFieldComponent,
  ],
  providers: [AvailableProductsStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './diary-product-picker-page.component.html',
  styleUrl: './diary-product-picker-page.component.scss',
})
export class DiaryProductPickerPageComponent {
  readonly store = inject(AvailableProductsStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly date = this.route.snapshot.paramMap.get('date') ?? '';
  readonly meal = this.route.snapshot.queryParamMap.get('meal');
  readonly back = `/app/diary/${this.date}`;
  ionViewWillEnter(): void {
    void this.store.initialize();
  }
  select(product: AvailableProductListItemViewModel): void {
    void this.router.navigate(['/app/diary', this.date, 'add', product.source, product.id], {
      queryParams: this.meal ? { meal: this.meal } : undefined,
    });
  }
  async more(event: InfiniteScrollCustomEvent): Promise<void> {
    try {
      await this.store.loadMore();
    } finally {
      await event.target.complete();
    }
  }
}
