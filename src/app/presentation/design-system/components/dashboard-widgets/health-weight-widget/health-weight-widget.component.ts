import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthWeightWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-weight-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-weight-widget.component.html',
  styleUrl: './health-weight-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthWeightWidgetComponent {
  @Input({ required: true }) model!: HealthWeightWidgetModel;

  height(value: number): number {
    const values = this.model.points.map((point) => point.value);
    const minimum = Math.min(...values, value);
    const maximum = Math.max(...values, value);
    return maximum === minimum ? 55 : 18 + ((value - minimum) / (maximum - minimum)) * 72;
  }
}
