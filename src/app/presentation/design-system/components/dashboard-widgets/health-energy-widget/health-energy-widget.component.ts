import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthEnergyWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-energy-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-energy-widget.component.html',
  styleUrl: './health-energy-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthEnergyWidgetComponent {
  @Input({ required: true }) model!: HealthEnergyWidgetModel;
}
