import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthProgressComponent } from '../../health-progress/health-progress.component';
import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthDailySummaryWidgetModel } from '../dashboard-widget.models';
import { HealthGoalProgressListComponent } from '../health-goal-progress-list/health-goal-progress-list.component';

@Component({
  selector: 'app-health-daily-summary-widget',
  imports: [
    IonIcon,
    RouterLink,
    HealthProgressComponent,
    HealthShareButtonComponent,
    HealthGoalProgressListComponent,
  ],
  templateUrl: './health-daily-summary-widget.component.html',
  styleUrl: './health-daily-summary-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthDailySummaryWidgetComponent {
  @Input({ required: true }) model!: HealthDailySummaryWidgetModel;
}
