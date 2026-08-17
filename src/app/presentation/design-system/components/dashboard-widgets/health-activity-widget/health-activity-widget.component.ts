import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthActivityWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-activity-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-activity-widget.component.html',
  styleUrl: './health-activity-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthActivityWidgetComponent {
  @Input({ required: true }) model!: HealthActivityWidgetModel;

  get mealProgress(): string {
    if (!this.model.totalMealCount) return '0%';
    return `${Math.min(100, (this.model.completedMealCount / this.model.totalMealCount) * 100)}%`;
  }
}
