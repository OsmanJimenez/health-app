import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';

import { AuthStore } from '../../auth/state/auth.store';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthPalettePickerComponent } from '../../design-system/components/health-palette-picker/health-palette-picker.component';
import { HealthSegmentedControlComponent } from '../../design-system/components/health-segmented-control/health-segmented-control.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { AccentPalette } from '../../design-system/theme/theme.models';
import { ThemeService } from '../../design-system/theme/theme.service';
import { ProfileStore } from '../../profile/state/profile.store';

@Component({
  selector: 'app-settings-page',
  imports: [
    IonContent,
    HealthPageScaffoldComponent,
    HealthPalettePickerComponent,
    HealthSegmentedControlComponent,
    HealthSubpageHeaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
})
export class SettingsPageComponent {
  readonly theme = inject(ThemeService);
  private readonly auth = inject(AuthStore);
  private readonly profile = inject(ProfileStore);
  readonly savingTheme = signal(false);
  readonly themeError = signal<string | null>(null);
  readonly savingPalette = signal(false);
  readonly themeOptions = [
    { value: 'system', label: 'Sistema' },
    { value: 'light', label: 'Claro' },
    { value: 'dark', label: 'Oscuro' },
  ] as const;

  async setTheme(value: string): Promise<void> {
    if (value === 'system' || value === 'light' || value === 'dark') {
      const user = this.auth.user();
      if (!user || this.savingTheme()) return;
      this.savingTheme.set(true);
      this.themeError.set(null);
      try {
        await this.profile.saveThemePreference(user.id, value);
      } catch {
        this.themeError.set('No pudimos guardar la preferencia de tema.');
      } finally {
        this.savingTheme.set(false);
      }
    }
  }

  async setPalette(value: AccentPalette): Promise<void> {
    const user = this.auth.user();
    if (!user || this.savingPalette()) return;
    this.savingPalette.set(true);
    this.themeError.set(null);
    try {
      await this.profile.saveAccentPalette(user.id, value);
    } catch {
      this.themeError.set('No pudimos guardar el color de acento.');
    } finally {
      this.savingPalette.set(false);
    }
  }
}
