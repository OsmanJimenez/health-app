import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthProteinWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-protein-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-protein-widget.component.html',
  styleUrl: './health-protein-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthProteinWidgetComponent {
  @Input({ required: true }) model!: HealthProteinWidgetModel;
}
