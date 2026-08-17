import {
  ChangeDetectionStrategy,
  Component,
  Input,
  Output,
  EventEmitter,
  booleanAttribute,
} from '@angular/core';
import { IonButton, IonIcon, IonSpinner } from '@ionic/angular/standalone';

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text';
export type ButtonType = 'button' | 'submit';

@Component({
  selector: 'app-health-button',
  templateUrl: './health-button.component.html',
  styleUrls: ['./health-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonButton, IonIcon, IonSpinner],
  host: { '[class.health-button--block]': 'block' },
})
export class HealthButtonComponent {
  @Input() variant: ButtonVariant = 'filled';
  @Input() type: ButtonType = 'button';
  @Input({ transform: booleanAttribute }) disabled = false;
  @Input({ transform: booleanAttribute }) loading = false;
  @Input({ transform: booleanAttribute }) block = false;
  @Input() leadingIcon: string | null = null;
  @Input() trailingIcon: string | null = null;
  @Input() label = '';

  @Output() readonly clicked = new EventEmitter<void>();

  get isDisabled(): boolean {
    return this.disabled || this.loading;
  }

  get ariaLabel(): string {
    return this.loading ? `${this.label} — cargando` : this.label;
  }

  get fill(): 'solid' | 'outline' | 'clear' {
    if (this.variant === 'outlined') return 'outline';
    if (this.variant === 'text') return 'clear';
    return 'solid';
  }

  onClick(): void {
    if (!this.isDisabled) {
      this.clicked.emit();
    }
  }
}
