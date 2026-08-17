import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthStore } from '../state/auth.store';
@Component({
  selector: 'app-auth-callback-page',
  templateUrl: './auth-callback-page.component.html',
  styleUrls: ['./auth-page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthCallbackPageComponent implements OnInit {
  readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  ngOnInit(): void {
    void this.processCallback();
  }
  private async processCallback(): Promise<void> {
    const ok = await this.store.handleCallback(location.href);
    if (ok)
      await this.router.navigateByUrl(
        this.store.status() === 'passwordRecovery' ? '/auth/reset-password' : '/app',
      );
  }
}
