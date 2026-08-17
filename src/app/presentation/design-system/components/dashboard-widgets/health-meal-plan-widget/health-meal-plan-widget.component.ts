import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthMealPlanWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-meal-plan-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-meal-plan-widget.component.html',
  styleUrl: './health-meal-plan-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthMealPlanWidgetComponent {
  @Input({ required: true }) model!: HealthMealPlanWidgetModel;
}
