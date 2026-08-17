import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthStreakWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-streak-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-streak-widget.component.html',
  styleUrl: './health-streak-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthStreakWidgetComponent {
  @Input({ required: true }) model!: HealthStreakWidgetModel;
}
