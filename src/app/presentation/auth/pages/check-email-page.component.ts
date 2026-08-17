import { ChangeDetectionStrategy, Component, OnDestroy, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { AuthStore } from '../state/auth.store';
@Component({
  selector: 'app-check-email-page',
  templateUrl: './check-email-page.component.html',
  styleUrls: ['./auth-page.scss'],
  imports: [RouterLink, HealthButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckEmailPageComponent implements OnDestroy {
  readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  readonly email: string | undefined;
  readonly cooldown = signal(0);
  private timer?: ReturnType<typeof setInterval>;
  constructor() {
    const candidate: unknown = this.router.getCurrentNavigation()?.extras.state?.['email'];
    this.email = typeof candidate === 'string' ? candidate : undefined;
  }
  get maskedEmail(): string {
    if (!this.email) return 'tu correo';
    const [local, domain] = this.email.split('@');
    return `${local?.slice(0, 2) ?? ''}***@${domain ?? ''}`;
  }
  async resend(): Promise<void> {
    if (!this.email || this.cooldown() > 0) return;
    if (await this.store.resendConfirmation(this.email)) {
      this.cooldown.set(60);
      this.timer = setInterval(() => {
        this.cooldown.update((v) => v - 1);
        if (this.cooldown() <= 0) {
          clearInterval(this.timer);
          this.timer = undefined;
        }
      }, 1000);
    }
  }
  changeEmail(): void {
    void this.router.navigateByUrl('/auth/register');
  }
  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
