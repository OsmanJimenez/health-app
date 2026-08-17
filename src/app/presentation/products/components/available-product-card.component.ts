import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { HealthListCardComponent } from '../../design-system/components/health-list-card/health-list-card.component';
import { ProductFoodIconComponent } from '../../design-system/components/product-food-icon/product-food-icon.component';
import { AvailableProductListItemViewModel } from '../models/available-product.view-models';

@Component({
  selector: 'app-available-product-card',
  imports: [HealthListCardComponent, ProductFoodIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './available-product-card.component.html',
  styleUrl: './available-product-card.component.scss',
})
export class AvailableProductCardComponent {
  @Input({ required: true }) product!: AvailableProductListItemViewModel;
  @Output() readonly selected = new EventEmitter<string>();
  failed = false;
}
