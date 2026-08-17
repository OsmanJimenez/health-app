import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { AuthStore } from '../state/auth.store';
@Component({
  selector: 'app-reset-password-page',
  templateUrl: './reset-password-page.component.html',
  styleUrls: ['./auth-page.scss'],
  imports: [ReactiveFormsModule, HealthButtonComponent, HealthTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordPageComponent {
  readonly showValidation = signal(false);
  readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  readonly form = new FormGroup({
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72)],
    }),
    confirm: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  async submit(): Promise<void> {
    this.showValidation.set(true);
    const { password, confirm } = this.form.getRawValue();
    if (this.form.invalid || password !== confirm) {
      this.form.markAllAsTouched();
      return;
    }
    if (await this.store.updatePassword(password))
      await this.router.navigate(['/auth/login'], {
        state: { message: 'Contraseña actualizada. Ya puedes iniciar sesión.' },
      });
  }
  error(name: 'password' | 'confirm'): string | null {
    const control = this.form.controls[name];
    if (
      (!control.invalid &&
        (name !== 'confirm' || control.value === this.form.controls.password.value)) ||
      (!this.showValidation() && !control.dirty)
    )
      return null;
    return name === 'password'
      ? 'Usa entre 8 y 72 caracteres.'
      : 'Las contraseñas deben coincidir.';
  }
}
