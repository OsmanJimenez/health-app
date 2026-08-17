import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthProfileWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-profile-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-profile-widget.component.html',
  styleUrl: './health-profile-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthProfileWidgetComponent {
  @Input({ required: true }) model!: HealthProfileWidgetModel;
}
