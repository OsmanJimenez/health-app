import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular/standalone';

import { HealthButtonComponent } from '../../../design-system/components/health-button/health-button.component';
import { HealthPageScaffoldComponent } from '../../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSubpageHeaderComponent } from '../../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../../design-system/components/health-text-field/health-text-field.component';
import { WellnessStore } from '../../state/wellness.store';

@Component({
  selector: 'app-wellness-weight-page',
  imports: [
    FormsModule,
    IonContent,
    IonIcon,
    HealthButtonComponent,
    HealthPageScaffoldComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
  ],
  templateUrl: './wellness-weight-page.component.html',
  styleUrl: './wellness-weight-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WellnessWeightPageComponent {
  readonly store = inject(WellnessStore);
  readonly validationError = signal<string | null>(null);
  weight: number | null = null;
  async ionViewWillEnter(): Promise<void> {
    await this.store.initialize();
    this.weight = this.store.day().weightKg;
  }
  save(): void {
    const value = Number(this.weight);
    if (!Number.isFinite(value) || value < 20 || value > 500) {
      this.validationError.set('El peso debe estar entre 20 y 500 kg.');
      return;
    }
    this.validationError.set(null);
    this.store.setWeight(value);
  }
}
