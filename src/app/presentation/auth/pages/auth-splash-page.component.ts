import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthStore } from '../state/auth.store';
@Component({
  selector: 'app-auth-splash-page',
  templateUrl: './auth-splash-page.component.html',
  styleUrls: ['./auth-page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthSplashPageComponent implements OnInit {
  private readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  ngOnInit(): void {
    void this.redirect();
  }
  private async redirect(): Promise<void> {
    await this.store.initialize();
    const target =
      this.store.status() === 'passwordRecovery'
        ? '/auth/reset-password'
        : this.store.isAuthenticated()
          ? '/app'
          : '/auth/login';
    await this.router.navigateByUrl(target);
  }
}
