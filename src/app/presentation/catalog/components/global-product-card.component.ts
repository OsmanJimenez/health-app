import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { HealthListCardComponent } from '../../design-system/components/health-list-card/health-list-card.component';
import { ProductFoodIconComponent } from '../../design-system/components/product-food-icon/product-food-icon.component';
import { GlobalProductListItemViewModel } from '../models/catalog.view-models';

@Component({
  selector: 'app-global-product-card',
  imports: [HealthListCardComponent, ProductFoodIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './global-product-card.component.html',
  styleUrl: './global-product-card.component.scss',
})
export class GlobalProductCardComponent {
  @Input({ required: true }) product!: GlobalProductListItemViewModel;
  @Output() readonly selected = new EventEmitter<string>();
  imageFailed = false;
}
