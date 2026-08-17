import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthProgressComponent } from '../../health-progress/health-progress.component';
import { HealthDailyGoalModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-goal-progress-list',
  imports: [IonIcon, RouterLink, HealthProgressComponent],
  templateUrl: './health-goal-progress-list.component.html',
  styleUrl: './health-goal-progress-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthGoalProgressListComponent {
  @Input({ required: true }) goals: readonly HealthDailyGoalModel[] = [];
}
