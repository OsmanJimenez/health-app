import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthCarbohydratesWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-carbohydrates-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-carbohydrates-widget.component.html',
  styleUrl: './health-carbohydrates-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthCarbohydratesWidgetComponent {
  @Input({ required: true }) model!: HealthCarbohydratesWidgetModel;
  readonly segments = Array.from({ length: 10 }, (_, index) => index);

  isFilled(index: number): boolean {
    return index < Math.round(Math.min(100, Math.max(0, this.model.progress)) / 10);
  }
}
