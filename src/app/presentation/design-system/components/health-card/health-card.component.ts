import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  booleanAttribute,
} from '@angular/core';
import { IonCard, IonCardContent, IonCardHeader, IonCardSubtitle } from '@ionic/angular/standalone';

export type CardVariant = 'elevated' | 'filled';

@Component({
  selector: 'app-health-card',
  templateUrl: './health-card.component.html',
  styleUrls: ['./health-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonCard, IonCardContent, IonCardHeader, IonCardSubtitle],
})
export class HealthCardComponent {
  @Input() title = '';
  @Input() subtitle: string | null = null;
  @Input() header: string | null = null;
  @Input() variant: CardVariant = 'elevated';
  @Input({ transform: booleanAttribute }) interactive = false;

  @Output() readonly cardClicked = new EventEmitter<void>();

  onClick(): void {
    if (this.interactive) {
      this.cardClicked.emit();
    }
  }
}
