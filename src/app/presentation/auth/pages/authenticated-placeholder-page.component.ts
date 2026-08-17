import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { ProfileStore } from '../../profile/state/profile.store';
import { AuthStore } from '../state/auth.store';
@Component({
  selector: 'app-authenticated-placeholder-page',
  templateUrl: './authenticated-placeholder-page.component.html',
  styleUrls: ['./auth-page.scss'],
  imports: [HealthButtonComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthenticatedPlaceholderPageComponent {
  readonly store = inject(AuthStore);
  readonly profile = inject(ProfileStore);
  private readonly router = inject(Router);
  async signOut(): Promise<void> {
    await this.store.signOut();
    this.profile.clear();
    await this.router.navigateByUrl('/auth/login');
  }
}
