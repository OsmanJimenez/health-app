import { ChangeDetectionStrategy, Component, Input, booleanAttribute } from '@angular/core';
import { IonProgressBar, IonSpinner } from '@ionic/angular/standalone';

export type ProgressMode = 'circular' | 'linear';
export type ProgressSize = 'small' | 'medium' | 'large';

@Component({
  selector: 'app-health-progress',
  templateUrl: './health-progress.component.html',
  styleUrls: ['./health-progress.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonProgressBar, IonSpinner],
})
export class HealthProgressComponent {
  @Input() mode: ProgressMode = 'linear';
  @Input() value: number | null = null;
  @Input({ transform: booleanAttribute }) indeterminate = false;
  @Input() accessibleLabel = 'Cargando';
  @Input() supportText: string | null = null;
  @Input() size: ProgressSize = 'medium';

  get isIndeterminate(): boolean {
    return this.indeterminate || this.value === null;
  }

  get ionProgressValue(): number | undefined {
    if (this.isIndeterminate) return undefined;
    return Math.min(1, Math.max(0, (this.value ?? 0) / 100));
  }

  get spinnerSize(): string {
    const map: Record<ProgressSize, string> = { small: '24px', medium: '40px', large: '56px' };
    return map[this.size];
  }

  get circularSize(): string {
    const map: Record<ProgressSize, string> = { small: '24px', medium: '40px', large: '56px' };
    return map[this.size];
  }
}
