import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IonItem } from '@ionic/angular/standalone';

@Component({
  selector: 'app-health-list-card',
  templateUrl: './health-list-card.component.html',
  styleUrls: ['./health-list-card.component.scss'],
  imports: [IonItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthListCardComponent {
  @Input() accessibleLabel: string | null = null;
  @Output() readonly selected = new EventEmitter<void>();
}
