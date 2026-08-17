import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { validatedReturnUrl } from '../guards/auth.guards';
import { AuthStore } from '../state/auth.store';
@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.component.html',
  styleUrls: ['./auth-page.scss'],
  imports: [ReactiveFormsModule, RouterLink, HealthButtonComponent, HealthTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPageComponent {
  readonly showValidation = signal(false);
  readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  async submit(): Promise<void> {
    this.showValidation.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    if (await this.store.signIn(email, password))
      await this.router.navigateByUrl(
        validatedReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl')),
      );
  }
  error(name: 'email' | 'password'): string | null {
    const control = this.form.controls[name];
    if (!control.invalid || (!this.showValidation() && !control.dirty)) return null;
    return name === 'email' ? 'Ingresa un correo electrónico válido.' : 'Ingresa tu contraseña.';
  }
}
