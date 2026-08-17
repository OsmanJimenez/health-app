import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthProgressComponent } from '../../health-progress/health-progress.component';
import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthGoalsWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-goals-widget',
  imports: [IonIcon, RouterLink, HealthProgressComponent, HealthShareButtonComponent],
  templateUrl: './health-goals-widget.component.html',
  styleUrl: './health-goals-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthGoalsWidgetComponent {
  @Input({ required: true }) model!: HealthGoalsWidgetModel;
}
