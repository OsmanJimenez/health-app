import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { AuthStore } from '../../auth/state/auth.store';
import { HealthActionTileComponent } from '../../design-system/components/health-action-tile/health-action-tile.component';
import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthHeroHeaderComponent } from '../../design-system/components/health-hero-header/health-hero-header.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSectionHeaderComponent } from '../../design-system/components/health-section-header/health-section-header.component';
import { ProfileStore } from '../state/profile.store';

@Component({
  selector: 'app-profile-page',
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
  imports: [
    IonContent,
    HealthActionTileComponent,
    HealthButtonComponent,
    HealthHeroHeaderComponent,
    HealthPageScaffoldComponent,
    HealthSectionHeaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePageComponent {
  readonly auth = inject(AuthStore);
  readonly store = inject(ProfileStore);
  private readonly router = inject(Router);

  async signOut(): Promise<void> {
    await this.auth.signOut();
    this.store.clear();
    await this.router.navigateByUrl('/auth/login');
  }

  editProfile(): void {
    void this.router.navigateByUrl('/app/profile/edit');
  }

  goalLabel(): string {
    return (
      {
        maintainWeight: 'Mantener peso',
        loseWeight: 'Perder peso',
        gainWeight: 'Ganar peso',
        gainMuscle: 'Ganar músculo',
        improveHabits: 'Mejorar hábitos',
      }[this.store.profile()?.primaryGoal ?? 'improveHabits'] ?? 'Mejorar hábitos'
    );
  }

  activityLabel(): string {
    return (
      {
        sedentary: 'Sedentario',
        light: 'Ligero',
        moderate: 'Moderado',
        active: 'Activo',
        veryActive: 'Muy activo',
      }[this.store.profile()?.activityLevel ?? 'moderate'] ?? 'Moderado'
    );
  }
}
