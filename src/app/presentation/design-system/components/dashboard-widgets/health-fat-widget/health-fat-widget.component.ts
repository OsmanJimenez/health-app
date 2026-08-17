import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthProgressComponent } from '../../health-progress/health-progress.component';
import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthFatWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-fat-widget',
  imports: [IonIcon, RouterLink, HealthProgressComponent, HealthShareButtonComponent],
  templateUrl: './health-fat-widget.component.html',
  styleUrl: './health-fat-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthFatWidgetComponent {
  @Input({ required: true }) model!: HealthFatWidgetModel;
}
