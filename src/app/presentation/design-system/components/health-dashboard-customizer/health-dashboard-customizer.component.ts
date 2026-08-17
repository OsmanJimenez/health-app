import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IonButton, IonCheckbox, IonIcon } from '@ionic/angular/standalone';

import {
  DashboardWidgetId,
  DashboardWidgetPreference,
} from '../dashboard-widgets/dashboard-widget.models';

export type DashboardWidget = DashboardWidgetPreference;
export type { DashboardWidgetId } from '../dashboard-widgets/dashboard-widget.models';

@Component({
  selector: 'app-health-dashboard-customizer',
  templateUrl: './health-dashboard-customizer.component.html',
  styleUrl: './health-dashboard-customizer.component.scss',
  imports: [IonButton, IonCheckbox, IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthDashboardCustomizerComponent {
  @Input({ required: true }) widgets: readonly DashboardWidget[] = [];
  @Output() visibilityChange = new EventEmitter<{ id: DashboardWidgetId; visible: boolean }>();
  @Output() move = new EventEmitter<{ id: DashboardWidgetId; direction: -1 | 1 }>();
}
