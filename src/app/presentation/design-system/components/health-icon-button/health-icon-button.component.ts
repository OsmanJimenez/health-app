import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  booleanAttribute,
} from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular/standalone';

export type IconButtonVariant = 'standard' | 'tonal';

@Component({
  selector: 'app-health-icon-button',
  templateUrl: './health-icon-button.component.html',
  styleUrls: ['./health-icon-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonButton, IonIcon],
})
export class HealthIconButtonComponent {
  @Input({ required: true }) icon = '';
  @Input({ required: true }) accessibleLabel = '';
  @Input() variant: IconButtonVariant = 'standard';
  @Input({ transform: booleanAttribute }) disabled = false;

  @Output() readonly clicked = new EventEmitter<void>();

  onClick(): void {
    if (!this.disabled) {
      this.clicked.emit();
    }
  }
}
