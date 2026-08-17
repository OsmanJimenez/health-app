import { ChangeDetectionStrategy, Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IonSelect } from '@ionic/angular/standalone';

@Component({
  selector: 'app-health-select-field',
  templateUrl: './health-select-field.component.html',
  styleUrl: './health-select-field.component.scss',
  imports: [IonSelect],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => HealthSelectFieldComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthSelectFieldComponent implements ControlValueAccessor {
  @Input({ required: true }) fieldLabel = '';
  @Input() overlayTitle = '';
  value: unknown = null;
  disabled = false;
  private onChange: (value: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  get interfaceOptions(): { header: string; cssClass: string } {
    return {
      header: this.overlayTitle || this.fieldLabel,
      cssClass: 'health-select-popover',
    };
  }

  writeValue(value: unknown): void {
    this.value = value;
  }
  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }
  changed(value: unknown): void {
    this.value = value;
    this.onChange(value);
  }
  touched(): void {
    this.onTouched();
  }
}
