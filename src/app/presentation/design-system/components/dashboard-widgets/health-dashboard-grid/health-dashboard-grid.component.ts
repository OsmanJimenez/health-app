import { ChangeDetectionStrategy, Component, HostBinding, Input } from '@angular/core';

import { DashboardWidgetSize } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-dashboard-grid',
  templateUrl: './health-dashboard-grid.component.html',
  styleUrl: './health-dashboard-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthDashboardGridComponent {}

@Component({
  selector: 'app-health-dashboard-grid-item',
  templateUrl: './health-dashboard-grid-item.component.html',
  styleUrl: './health-dashboard-grid-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthDashboardGridItemComponent {
  @Input() size: DashboardWidgetSize = 'wide';

  @HostBinding('attr.data-size')
  get dataSize(): DashboardWidgetSize {
    return this.size;
  }
}
