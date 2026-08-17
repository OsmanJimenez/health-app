import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IonButton, IonDatetime, IonModal } from '@ionic/angular/standalone';

@Component({
  selector: 'app-health-date-field',
  imports: [IonButton, IonDatetime, IonModal],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => HealthDateFieldComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './health-date-field.component.html',
  styleUrl: './health-date-field.component.scss',
})
export class HealthDateFieldComponent implements ControlValueAccessor {
  readonly label = input('Fecha');
  readonly max = input<string>();
  readonly min = input<string>();
  private static sequence = 0;
  readonly buttonId = `date-button-${++HealthDateFieldComponent.sequence}`;
  readonly datetimeId = `date-picker-${HealthDateFieldComponent.sequence}`;
  value = '';
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  writeValue(value: string | null): void {
    this.value = value ?? '';
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  changed(value: string | string[] | null | undefined): void {
    if (typeof value !== 'string') return;
    this.value = value.slice(0, 10);
    this.onChange(this.value);
    this.onTouched();
  }
  get displayValue(): string {
    if (!this.value) return 'Seleccionar fecha';
    const [year, month, day] = this.value.split('-').map(Number);
    return new Intl.DateTimeFormat('es-CO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(year, month - 1, day));
  }
}
