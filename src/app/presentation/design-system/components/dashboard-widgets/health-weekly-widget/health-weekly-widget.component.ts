import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthWeeklyDayModel, HealthWeeklyWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-weekly-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-weekly-widget.component.html',
  styleUrl: './health-weekly-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthWeeklyWidgetComponent {
  @Input({ required: true }) model!: HealthWeeklyWidgetModel;

  height(day: HealthWeeklyDayModel): number {
    const maximum = Math.max(...this.model.days.map((item) => item.energyKcal), 1);
    return day.registered ? Math.max(10, (day.energyKcal / maximum) * 100) : 4;
  }
}
