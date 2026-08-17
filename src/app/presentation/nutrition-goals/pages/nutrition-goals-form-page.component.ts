import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { SetNutritionGoalsCommand } from '@core/nutrition-goals/entities/nutrition-goal-set';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { ConfirmationService } from '../../design-system/services/confirmation.service';
import { NutritionGoalsStore } from '../state/nutrition-goals.store';
type OptionalGoal = 'protein' | 'carbohydrates' | 'fat' | 'fiber' | 'sugar' | 'sodium';
@Component({
  selector: 'app-nutrition-goals-form-page',
  imports: [
    ReactiveFormsModule,
    IonContent,
    HealthButtonComponent,
    HealthPageScaffoldComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nutrition-goals-form-page.component.html',
  styleUrl: './nutrition-goals-form-page.component.scss',
})
export class NutritionGoalsFormPageComponent {
  readonly store = inject(NutritionGoalsStore);
  private readonly router = inject(Router);
  private readonly confirmation = inject(ConfirmationService);
  readonly showValidation = signal(false);
  readonly form = new FormGroup({
    energyKcal: new FormControl<number | null>(null, {
      validators: [(c) => Validators.required(c), Validators.min(100), Validators.max(10000)],
    }),
    protein: this.optional(0.1, 2000),
    carbohydrates: this.optional(0.1, 2000),
    fat: this.optional(0.1, 2000),
    fiber: this.optional(0.1, 1000),
    sugar: this.optional(0.1, 1000),
    sodium: this.optional(1, 100000),
  });
  async ionViewWillEnter(): Promise<void> {
    await this.store.loadCurrent();
    const raw = this.store.raw();
    if (raw) this.form.patchValue(raw);
  }
  async submit(): Promise<void> {
    this.showValidation.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.store.status() === 'configured') {
      const confirmed = await this.confirmation.confirm({
        title: 'Actualizar objetivos',
        description:
          'Los nuevos valores se aplicarán desde hoy. Los días anteriores conservarán los objetivos que estaban vigentes.',
        confirmLabel: 'Actualizar',
      });
      if (!confirmed) return;
    }
    const value = this.form.getRawValue();
    const command: SetNutritionGoalsCommand = {
      energyKcal: value.energyKcal ?? 0,
      ...this.present('protein', value.protein),
      ...this.present('carbohydrates', value.carbohydrates),
      ...this.present('fat', value.fat),
      ...this.present('fiber', value.fiber),
      ...this.present('sugar', value.sugar),
      ...this.present('sodium', value.sodium),
    };
    if (await this.store.save(command)) await this.router.navigateByUrl('/app/wellness/goals');
  }
  fieldError(name: keyof typeof this.form.controls, min: number, max: number): string | null {
    const control = this.form.controls[name];
    if (!control.invalid || (!this.showValidation() && !control.dirty && !control.touched))
      return null;
    if (control.hasError('required')) return 'Este valor es obligatorio.';
    if (control.hasError('min')) return `Debe ser igual o mayor que ${min}.`;
    if (control.hasError('max')) return `Debe ser igual o menor que ${max}.`;
    return 'Revisa este valor.';
  }
  private optional(min: number, max: number) {
    return new FormControl<number | null>(null, {
      validators: [Validators.min(min), Validators.max(max)],
    });
  }
  private present(key: OptionalGoal, value: number | null): Partial<Record<OptionalGoal, number>> {
    return value === null ? {} : { [key]: value };
  }
}
