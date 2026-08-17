import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthTipWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-tip-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-tip-widget.component.html',
  styleUrl: './health-tip-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthTipWidgetComponent {
  @Input({ required: true }) model!: HealthTipWidgetModel;
}
