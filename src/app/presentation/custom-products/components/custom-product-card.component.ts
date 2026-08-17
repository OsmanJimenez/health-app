import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { HealthListCardComponent } from '../../design-system/components/health-list-card/health-list-card.component';
import { ProductFoodIconComponent } from '../../design-system/components/product-food-icon/product-food-icon.component';
import { CustomProductListItemViewModel } from '../models/custom-product.view-models';

@Component({
  selector: 'app-custom-product-card',
  imports: [HealthListCardComponent, ProductFoodIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custom-product-card.component.html',
  styleUrl: './custom-product-card.component.scss',
})
export class CustomProductCardComponent {
  @Input({ required: true }) product!: CustomProductListItemViewModel;
  @Output() readonly selected = new EventEmitter<string>();
  failed = false;
}
