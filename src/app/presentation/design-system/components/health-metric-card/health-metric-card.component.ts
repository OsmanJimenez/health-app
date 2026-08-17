import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';

export type MetricCardTone = 'primary' | 'secondary' | 'tertiary';

@Component({
  selector: 'app-health-metric-card',
  imports: [IonIcon],
  templateUrl: './health-metric-card.component.html',
  styleUrl: './health-metric-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthMetricCardComponent {
  @Input({ required: true }) label = '';
  @Input({ required: true }) value = '';
  @Input() icon: string | null = null;
  @Input() support: string | null = null;
  @Input() tone: MetricCardTone = 'secondary';
}
