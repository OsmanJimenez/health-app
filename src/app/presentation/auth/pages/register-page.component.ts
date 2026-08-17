import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonCheckbox } from '@ionic/angular/standalone';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { AuthStore } from '../state/auth.store';
@Component({
  selector: 'app-register-page',
  templateUrl: './register-page.component.html',
  styleUrls: ['./auth-page.scss'],
  imports: [
    ReactiveFormsModule,
    IonCheckbox,
    RouterLink,
    HealthButtonComponent,
    HealthTextFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPageComponent {
  readonly showValidation = signal(false);
  readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72)],
    }),
    confirm: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
  });
  async submit(): Promise<void> {
    this.showValidation.set(true);
    if (this.form.invalid || this.form.value.password !== this.form.value.confirm) {
      this.form.markAllAsTouched();
      return;
    }
    const result = await this.store.signUp(
      this.form.value.email ?? '',
      this.form.value.password ?? '',
    );
    if (result?.status === 'confirmationRequired')
      await this.router.navigate(['/auth/check-email'], { state: { email: result.email.value } });
    else if (result?.status === 'authenticated') await this.router.navigateByUrl('/app');
  }
  error(name: 'email' | 'password' | 'confirm'): string | null {
    const control = this.form.controls[name];
    if (
      (!control.invalid &&
        (name !== 'confirm' || control.value === this.form.controls.password.value)) ||
      (!this.showValidation() && !control.dirty)
    )
      return null;
    if (name === 'email') return 'Ingresa un correo electrónico válido.';
    if (name === 'password') return 'La contraseña debe tener entre 8 y 72 caracteres.';
    return 'Las contraseñas deben coincidir.';
  }
}
