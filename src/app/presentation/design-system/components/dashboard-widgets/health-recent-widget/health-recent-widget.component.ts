import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { ProductFoodIconComponent } from '../../product-food-icon/product-food-icon.component';
import { HealthRecentWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-recent-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent, ProductFoodIconComponent],
  templateUrl: './health-recent-widget.component.html',
  styleUrl: './health-recent-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthRecentWidgetComponent {
  @Input({ required: true }) model!: HealthRecentWidgetModel;
}
