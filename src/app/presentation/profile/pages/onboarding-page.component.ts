import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent, IonSelectOption } from '@ionic/angular/standalone';

import { toLocalDate } from '@core/common/types/date-utils';
import {
  ProfileInput,
  ThemePreference,
  UnitSystem,
  UserHeight,
  UserWeight,
} from '@core/profile/entities/user-profile';

import { AuthStore } from '../../auth/state/auth.store';
import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthDateFieldComponent } from '../../design-system/components/health-date-field/health-date-field.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthPalettePickerComponent } from '../../design-system/components/health-palette-picker/health-palette-picker.component';
import { HealthSelectFieldComponent } from '../../design-system/components/health-select-field/health-select-field.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { HealthTextareaFieldComponent } from '../../design-system/components/health-textarea-field/health-textarea-field.component';
import { ThemeService } from '../../design-system/theme/theme.service';
import { ProfileStore } from '../state/profile.store';

@Component({
  selector: 'app-onboarding-page',
  templateUrl: './onboarding-page.component.html',
  styleUrls: ['../../auth/pages/auth-page.scss', './onboarding-page.component.scss'],
  imports: [
    ReactiveFormsModule,
    NgTemplateOutlet,
    HealthButtonComponent,
    HealthDateFieldComponent,
    HealthPageScaffoldComponent,
    IonContent,
    IonSelectOption,
    HealthPalettePickerComponent,
    HealthSelectFieldComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
    HealthTextareaFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingPageComponent {
  readonly auth = inject(AuthStore);
  readonly store = inject(ProfileStore);
  private readonly router = inject(Router);
  readonly theme = inject(ThemeService);
  readonly editing = this.router.url.startsWith('/app/profile');
  readonly today = this.local(new Date());
  readonly step = signal(this.editing ? 2 : 1);
  readonly showValidation = signal(false);
  readonly form = new FormGroup({
    displayName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(80)],
    }),
    biography: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(240)] }),
    birthDate: new FormControl('', { nonNullable: true }),
    height: new FormControl<number | null>(null, [Validators.min(50), Validators.max(300)]),
    weight: new FormControl<number | null>(null, [Validators.min(20), Validators.max(500)]),
    unitSystem: new FormControl<UnitSystem>('metric', { nonNullable: true }),
    activityLevel: new FormControl<'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'>(
      'moderate',
      { nonNullable: true },
    ),
    primaryGoal: new FormControl<
      'maintainWeight' | 'loseWeight' | 'gainWeight' | 'gainMuscle' | 'improveHabits'
    >('improveHabits', { nonNullable: true }),
    theme: new FormControl<ThemePreference>('system', { nonNullable: true }),
  });
  constructor() {
    const profile = this.store.profile();
    this.form.patchValue({
      displayName: profile?.displayName ?? '',
      biography: profile?.biography ?? '',
      birthDate: profile?.birthDate ?? '',
      height: profile?.height?.centimeters ?? null,
      weight: profile?.weight?.kilograms ?? null,
      unitSystem: profile?.unitSystem ?? 'metric',
      activityLevel: profile?.activityLevel ?? 'moderate',
      primaryGoal: profile?.primaryGoal ?? 'improveHabits',
      theme: this.store.preferences()?.themePreference ?? 'system',
    });
  }
  async next(): Promise<void> {
    if (this.step() === 1) {
      this.step.set(2);
      return;
    }
    if (this.step() === 2) {
      this.showValidation.set(true);
      if (this.form.invalid) {
        this.form.markAllAsTouched();
        return;
      }
      const user = this.auth.user();
      if (!user) return;
      if (await this.store.saveProfile(user.id, this.input())) this.step.set(3);
      return;
    }
    const user = this.auth.user();
    if (
      user &&
      (await this.store.finish(user.id, this.form.controls.theme.value, this.theme.palette()))
    )
      await this.router.navigateByUrl(this.editing ? '/app/profile' : '/app');
  }
  back(): void {
    this.step.update((value) => Math.max(1, value - 1));
  }
  fieldError(name: 'displayName' | 'height' | 'weight'): string | null {
    const control = this.form.controls[name];
    if (!control.invalid || (!this.showValidation() && !control.dirty)) return null;
    if (name === 'displayName') return 'El nombre debe tener entre 2 y 80 caracteres.';
    return name === 'height'
      ? 'La estatura debe estar entre 50 y 300 cm.'
      : 'El peso debe estar entre 20 y 500 kg.';
  }
  private input(): ProfileInput {
    const v = this.form.getRawValue();
    return {
      displayName: v.displayName,
      biography: v.biography || undefined,
      birthDate: v.birthDate ? toLocalDate(v.birthDate) : undefined,
      height: v.height === null ? undefined : UserHeight.create(v.height),
      weight: v.weight === null ? undefined : UserWeight.create(v.weight),
      unitSystem: v.unitSystem,
      activityLevel: v.activityLevel,
      primaryGoal: v.primaryGoal,
    };
  }
  private local(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
