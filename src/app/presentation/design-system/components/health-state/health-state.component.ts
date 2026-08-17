import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  booleanAttribute,
} from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthButtonComponent } from '../health-button/health-button.component';

export type StateVariant = 'empty' | 'error' | 'loading' | 'success';

const DEFAULT_ICONS: Record<StateVariant, string> = {
  empty: 'file-tray-outline',
  error: 'alert-circle-outline',
  loading: 'hourglass-outline',
  success: 'checkmark-circle-outline',
};

@Component({
  selector: 'app-health-state',
  templateUrl: './health-state.component.html',
  styleUrls: ['./health-state.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonIcon, HealthButtonComponent],
})
export class HealthStateComponent {
  @Input({ required: true }) variant: StateVariant = 'empty';
  @Input({ required: true }) stateTitle = '';
  @Input() description: string | null = null;
  @Input() icon: string | null = null;
  @Input({ transform: booleanAttribute }) hasAction = false;
  @Input() actionLabel = 'Reintentar';

  @Output() readonly actionClicked = new EventEmitter<void>();

  get resolvedIcon(): string {
    return this.icon ?? DEFAULT_ICONS[this.variant];
  }

  get isError(): boolean {
    return this.variant === 'error';
  }
}
