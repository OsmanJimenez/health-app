import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthWaterWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-water-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-water-widget.component.html',
  styleUrl: './health-water-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthWaterWidgetComponent {
  @Input({ required: true }) model!: HealthWaterWidgetModel;
  @Output() addWater = new EventEmitter<void>();
  @Output() removeWater = new EventEmitter<void>();
  readonly cups = Array.from({ length: 8 }, (_, index) => index);

  isFilled(index: number): boolean {
    return index < Math.round(Math.min(100, Math.max(0, this.model.progress)) / 12.5);
  }
}
