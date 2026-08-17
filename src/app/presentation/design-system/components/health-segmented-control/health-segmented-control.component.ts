import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export interface HealthSegmentOption {
  readonly value: string;
  readonly label: string;
}

@Component({
  selector: 'app-health-segmented-control',
  templateUrl: './health-segmented-control.component.html',
  styleUrl: './health-segmented-control.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthSegmentedControlComponent {
  @Input({ required: true }) options: readonly HealthSegmentOption[] = [];
  @Input({ required: true }) value = '';
  @Input() ariaLabel = 'Opciones';
  @Output() readonly valueChange = new EventEmitter<string>();
}
