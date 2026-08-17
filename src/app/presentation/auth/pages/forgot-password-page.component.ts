import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { AuthStore } from '../state/auth.store';
@Component({
  selector: 'app-forgot-password-page',
  templateUrl: './forgot-password-page.component.html',
  styleUrls: ['./auth-page.scss'],
  imports: [ReactiveFormsModule, RouterLink, HealthButtonComponent, HealthTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordPageComponent {
  readonly store = inject(AuthStore);
  readonly sent = signal(false);
  readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  async submit(): Promise<void> {
    if (this.email.invalid) {
      this.email.markAsTouched();
      return;
    }
    this.sent.set(await this.store.requestPasswordReset(this.email.value));
  }
  emailError(): string | null {
    return this.email.invalid && (this.email.touched || this.email.dirty)
      ? 'Ingresa un correo electrónico válido.'
      : null;
  }
}
