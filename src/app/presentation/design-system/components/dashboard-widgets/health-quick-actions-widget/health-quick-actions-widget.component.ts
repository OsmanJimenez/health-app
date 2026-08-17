import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthQuickActionsWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-quick-actions-widget',
  imports: [IonIcon, RouterLink],
  templateUrl: './health-quick-actions-widget.component.html',
  styleUrl: './health-quick-actions-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthQuickActionsWidgetComponent {
  @Input({ required: true }) model!: HealthQuickActionsWidgetModel;
}
