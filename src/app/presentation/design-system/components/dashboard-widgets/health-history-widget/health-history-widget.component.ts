import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthHistoryWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-history-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-history-widget.component.html',
  styleUrl: './health-history-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthHistoryWidgetComponent {
  @Input({ required: true }) model!: HealthHistoryWidgetModel;

  get path(): string {
    const points = this.model.points;
    if (!points.length) return '';
    const maximum = Math.max(...points.map((point) => point.value), 1);
    return points
      .map((point, index) => {
        const x = 8 + (index / Math.max(points.length - 1, 1)) * 304;
        const y = 104 - (point.value / maximum) * 88;
        return `${index ? 'L' : 'M'} ${x} ${y}`;
      })
      .join(' ');
  }
}
