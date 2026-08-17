import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonCheckbox, IonContent, IonIcon } from '@ionic/angular/standalone';

import { HealthButtonComponent } from '../../../design-system/components/health-button/health-button.component';
import { HealthPageScaffoldComponent } from '../../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSubpageHeaderComponent } from '../../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../../design-system/components/health-text-field/health-text-field.component';
import { WellnessStore } from '../../state/wellness.store';

@Component({
  selector: 'app-wellness-reminders-page',
  imports: [
    FormsModule,
    IonButton,
    IonCheckbox,
    IonContent,
    IonIcon,
    HealthButtonComponent,
    HealthPageScaffoldComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
  ],
  templateUrl: './wellness-reminders-page.component.html',
  styleUrl: './wellness-reminders-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WellnessRemindersPageComponent {
  readonly store = inject(WellnessStore);
  readonly validationError = signal<string | null>(null);
  title = '';
  time = '08:00';
  ionViewWillEnter(): void {
    void this.store.initialize();
  }
  async add(): Promise<void> {
    if (!this.title.trim() || !/^\d{2}:\d{2}$/.test(this.time)) {
      this.validationError.set('Escribe un nombre y selecciona una hora válida.');
      return;
    }
    this.validationError.set(null);
    await this.store.addReminder(this.title, this.time);
    if (!this.store.error()) this.title = '';
  }
}
