import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  booleanAttribute,
} from '@angular/core';
import { IonChip, IonIcon, IonLabel } from '@ionic/angular/standalone';

@Component({
  selector: 'app-health-chip',
  templateUrl: './health-chip.component.html',
  styleUrls: ['./health-chip.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonChip, IonIcon, IonLabel],
})
export class HealthChipComponent {
  @Input({ required: true }) chipLabel = '';
  @Input({ transform: booleanAttribute }) selected = false;
  @Input({ transform: booleanAttribute }) disabled = false;
  @Input() icon: string | null = null;

  @Output() readonly selectionChange = new EventEmitter<boolean>();

  toggle(): void {
    if (!this.disabled) {
      this.selectionChange.emit(!this.selected);
    }
  }
}
