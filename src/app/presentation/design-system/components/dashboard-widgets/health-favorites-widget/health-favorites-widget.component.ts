import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { ProductFoodIconComponent } from '../../product-food-icon/product-food-icon.component';
import { HealthFavoritesWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-favorites-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent, ProductFoodIconComponent],
  templateUrl: './health-favorites-widget.component.html',
  styleUrl: './health-favorites-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthFavoritesWidgetComponent {
  @Input({ required: true }) model!: HealthFavoritesWidgetModel;
}
