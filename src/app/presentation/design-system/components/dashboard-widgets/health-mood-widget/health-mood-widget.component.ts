import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

import { HealthShareButtonComponent } from '../../health-share-button/health-share-button.component';
import { HealthMoodWidgetModel } from '../dashboard-widget.models';

@Component({
  selector: 'app-health-mood-widget',
  imports: [IonIcon, RouterLink, HealthShareButtonComponent],
  templateUrl: './health-mood-widget.component.html',
  styleUrl: './health-mood-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthMoodWidgetComponent {
  @Input({ required: true }) model!: HealthMoodWidgetModel;
  @Output() moodSelected = new EventEmitter<1 | 2 | 3 | 4 | 5>();
  readonly moods = [
    { value: 1 as const, emoji: '😞', label: 'Muy mal' },
    { value: 2 as const, emoji: '🙁', label: 'Bajo' },
    { value: 3 as const, emoji: '😐', label: 'Neutral' },
    { value: 4 as const, emoji: '🙂', label: 'Bien' },
    { value: 5 as const, emoji: '😄', label: 'Muy bien' },
  ];
}
