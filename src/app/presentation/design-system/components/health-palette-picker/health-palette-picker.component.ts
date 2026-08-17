import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IonRadio, IonRadioGroup } from '@ionic/angular/standalone';

import { isAccentPalette, type AccentPalette } from '../../theme/theme.models';

@Component({
  selector: 'app-health-palette-picker',
  templateUrl: './health-palette-picker.component.html',
  styleUrl: './health-palette-picker.component.scss',
  imports: [IonRadio, IonRadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthPalettePickerComponent {
  @Input({ required: true }) value: AccentPalette = 'green';
  @Output() readonly valueChange = new EventEmitter<AccentPalette>();
  readonly options: readonly { value: AccentPalette; label: string; color: string }[] = [
    { value: 'green', label: 'Vital', color: '#00a86b' },
    { value: 'teal', label: 'Turquesa', color: '#00897b' },
    { value: 'cyan', label: 'Cielo', color: '#0097a7' },
    { value: 'blue', label: 'Calma', color: '#3278d4' },
    { value: 'indigo', label: 'Índigo', color: '#4f64c5' },
    { value: 'violet', label: 'Energía', color: '#8254cc' },
    { value: 'magenta', label: 'Creativo', color: '#a83b91' },
    { value: 'rose', label: 'Rosa', color: '#b83f68' },
    { value: 'coral', label: 'Coral', color: '#c45e59' },
    { value: 'orange', label: 'Naranja', color: '#bd5b00' },
    { value: 'amber', label: 'Ámbar', color: '#9a6a00' },
    { value: 'lime', label: 'Lima', color: '#668000' },
  ];

  changed(value: unknown): void {
    if (isAccentPalette(value)) this.valueChange.emit(value);
  }
}
