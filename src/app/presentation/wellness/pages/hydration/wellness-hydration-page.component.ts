import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonIcon } from '@ionic/angular/standalone';

import { HealthButtonComponent } from '../../../design-system/components/health-button/health-button.component';
import { HealthPageScaffoldComponent } from '../../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthProgressComponent } from '../../../design-system/components/health-progress/health-progress.component';
import { HealthSubpageHeaderComponent } from '../../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../../design-system/components/health-text-field/health-text-field.component';
import { WellnessStore } from '../../state/wellness.store';

@Component({
  selector: 'app-wellness-hydration-page',
  imports: [
    FormsModule,
    IonButton,
    IonContent,
    IonIcon,
    HealthButtonComponent,
    HealthPageScaffoldComponent,
    HealthProgressComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
  ],
  templateUrl: './wellness-hydration-page.component.html',
  styleUrl: './wellness-hydration-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WellnessHydrationPageComponent {
  readonly store = inject(WellnessStore);
  readonly validationError = signal<string | null>(null);
  waterTarget = 2000;
  async ionViewWillEnter(): Promise<void> {
    await this.store.initialize();
    this.waterTarget = this.store.day().waterTargetMl;
  }
  saveTarget(): void {
    const value = Number(this.waterTarget);
    if (value < 500 || value > 10000) {
      this.validationError.set('La meta debe estar entre 500 y 10.000 ml.');
      return;
    }
    this.validationError.set(null);
    this.store.setWaterTarget(value);
  }
}
