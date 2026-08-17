import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';

import { HealthPageScaffoldComponent } from '../../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSubpageHeaderComponent } from '../../../design-system/components/health-subpage-header/health-subpage-header.component';
import { MoodValue, WellnessStore } from '../../state/wellness.store';

@Component({
  selector: 'app-wellness-mood-page',
  imports: [IonContent, IonIcon, HealthPageScaffoldComponent, HealthSubpageHeaderComponent],
  templateUrl: './wellness-mood-page.component.html',
  styleUrl: './wellness-mood-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WellnessMoodPageComponent {
  readonly store = inject(WellnessStore);
  readonly moods: readonly { value: MoodValue; icon: string; label: string }[] = [
    { value: 1, icon: '😞', label: 'Muy mal' },
    { value: 2, icon: '🙁', label: 'Bajo' },
    { value: 3, icon: '😐', label: 'Neutral' },
    { value: 4, icon: '🙂', label: 'Bien' },
    { value: 5, icon: '😄', label: 'Muy bien' },
  ];
  ionViewWillEnter(): void {
    void this.store.initialize();
  }
}
