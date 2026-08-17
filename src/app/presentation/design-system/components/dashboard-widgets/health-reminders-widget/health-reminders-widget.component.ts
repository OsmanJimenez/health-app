import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthRemindersWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-reminders-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-reminders-widget.component.html',
  styleUrl: './health-reminders-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthRemindersWidgetComponent {
  @Input({ required: true }) model!: HealthRemindersWidgetModel;
  @Output() reminderToggle = new EventEmitter<string>();
}
