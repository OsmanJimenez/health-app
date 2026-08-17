import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  forwardRef,
  inject,
  booleanAttribute,
  signal,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';
import { IonButton, IonIcon, IonInput } from '@ionic/angular/standalone';

export type TextFieldType = 'text' | 'email' | 'password' | 'number' | 'time';

@Component({
  selector: 'app-health-text-field',
  templateUrl: './health-text-field.component.html',
  styleUrls: ['./health-text-field.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, IonButton, IonIcon, IonInput],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => HealthTextFieldComponent),
      multi: true,
    },
  ],
})
export class HealthTextFieldComponent implements ControlValueAccessor {
  private readonly cdr = inject(ChangeDetectorRef);

  @Input({ required: true }) fieldLabel = '';
  @Input() placeholder = '';
  @Input() helpText: string | null = null;
  @Input() errorMessage: string | null = null;
  @Input({ transform: booleanAttribute }) forceError = false;
  @Input() fieldType: TextFieldType = 'text';
  @Input() min: number | null = null;
  @Input() max: number | null = null;
  @Input() step: number | null = null;
  @Input({ transform: booleanAttribute }) required = false;
  private _disabled = false;

  @Input({ transform: booleanAttribute })
  set disabled(value: boolean) {
    this._disabled = value;
    if (value) {
      this.control.disable({ emitEvent: false });
    } else {
      this.control.enable({ emitEvent: false });
    }
    this.cdr.markForCheck();
  }
  get disabled(): boolean {
    return this._disabled;
  }
  @Input() prefixIcon: string | null = null;
  @Input() suffixIcon: string | null = null;
  @Input({ transform: booleanAttribute }) revealable = false;
  readonly revealed = signal(false);

  readonly control = new FormControl<string>('');

  private onChange: (value: string | number | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    this.control.valueChanges.subscribe((value) => {
      const normalized = value ?? '';
      this.onChange(
        this.fieldType === 'number' ? (normalized === '' ? null : Number(normalized)) : normalized,
      );
    });
  }

  writeValue(value: string | number | null): void {
    this.control.setValue(value === null || value === undefined ? '' : String(value), {
      emitEvent: false,
    });
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (isDisabled) {
      this.control.disable();
    } else {
      this.control.enable();
    }
    this.cdr.markForCheck();
  }

  onBlur(): void {
    this.control.markAsTouched();
    this.onTouched();
    this.cdr.markForCheck();
  }

  get showError(): boolean {
    return !!this.errorMessage && (this.forceError || this.control.touched || this.control.dirty);
  }

  get effectiveType(): TextFieldType {
    return this.revealable && this.revealed() ? 'text' : this.fieldType;
  }

  get effectivePlaceholder(): string {
    return this.placeholder.trim() === this.fieldLabel.trim() ? '' : this.placeholder;
  }
}
