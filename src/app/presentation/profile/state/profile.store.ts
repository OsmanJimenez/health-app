import { Injectable, computed, inject, signal } from '@angular/core';

import {
  AccentPalettePreference,
  ProfileInput,
  ThemePreference,
  UserPreferences,
  UserProfile,
} from '@core/profile/entities/user-profile';
import {
  CompleteOnboardingUseCase,
  CreateUserProfileUseCase,
  GetOnboardingStatusUseCase,
  GetUserPreferencesUseCase,
  SaveAccentPaletteUseCase,
  SaveThemePreferenceUseCase,
  UpdateUserProfileUseCase,
} from '@core/profile/use-cases/profile.use-cases';
import { UserId } from '@core/user/value-objects/ids';

import { ThemeService } from '../../design-system/theme/theme.service';
type Status = 'idle' | 'loading' | 'missing' | 'incomplete' | 'complete' | 'error';
@Injectable()
export class ProfileStore {
  private readonly state = signal<{
    status: Status;
    profile: UserProfile | null;
    preferences: UserPreferences | null;
    saving: boolean;
    error: string | null;
  }>({ status: 'idle', profile: null, preferences: null, saving: false, error: null });
  private readonly statusUseCase = inject(GetOnboardingStatusUseCase);
  private readonly createUseCase = inject(CreateUserProfileUseCase);
  private readonly updateUseCase = inject(UpdateUserProfileUseCase);
  private readonly completeUseCase = inject(CompleteOnboardingUseCase);
  private readonly getPrefs = inject(GetUserPreferencesUseCase);
  private readonly saveTheme = inject(SaveThemePreferenceUseCase);
  private readonly saveAccent = inject(SaveAccentPaletteUseCase);
  private readonly theme = inject(ThemeService);
  private loadedUser?: string;
  readonly profile = computed(() => this.state().profile);
  readonly preferences = computed(() => this.state().preferences);
  readonly isLoading = computed(() => this.state().status === 'loading');
  readonly requiresOnboarding = computed(() =>
    ['missing', 'incomplete'].includes(this.state().status),
  );
  readonly isOnboardingComplete = computed(() => this.state().status === 'complete');
  readonly isSaving = computed(() => this.state().saving);
  readonly error = computed(() => this.state().error);
  async load(userId: UserId): Promise<void> {
    if (this.loadedUser === userId.value && this.state().status !== 'error') return;
    this.patch({ status: 'loading', error: null });
    try {
      const [result, prefs] = await Promise.all([
        this.statusUseCase.execute(userId),
        this.getPrefs.execute(userId),
      ]);
      this.loadedUser = userId.value;
      this.patch({
        profile: result.profile,
        preferences: prefs,
        status:
          result.status === 'completed' ? 'complete' : result.profile ? 'incomplete' : 'missing',
      });
      this.theme.setPreference(prefs?.themePreference ?? 'system');
      this.theme.setPalette(prefs?.accentPalette ?? 'green');
    } catch {
      this.patch({ status: 'error', error: 'No pudimos cargar tu perfil.' });
    }
  }
  async saveProfile(userId: UserId, input: ProfileInput): Promise<boolean> {
    this.patch({ saving: true, error: null });
    try {
      const profile = this.state().profile
        ? await this.updateUseCase.execute(userId, input)
        : await this.createUseCase.execute(userId, input);
      this.patch({ profile, status: 'incomplete' });
      return true;
    } catch {
      this.patch({ error: 'No pudimos guardar los cambios.' });
      return false;
    } finally {
      this.patch({ saving: false });
    }
  }
  async finish(
    userId: UserId,
    theme: ThemePreference,
    accentPalette: AccentPalettePreference,
  ): Promise<boolean> {
    this.patch({ saving: true, error: null });
    try {
      await this.saveTheme.execute(userId, theme, this.state().preferences);
      const preferences = await this.saveAccent.execute(userId, accentPalette);
      const profile = await this.completeUseCase.execute(userId);
      this.patch({ profile, preferences, status: 'complete' });
      this.theme.setPreference(theme);
      this.theme.setPalette(accentPalette);
      return true;
    } catch {
      this.patch({ error: 'No pudimos finalizar la configuración.' });
      return false;
    } finally {
      this.patch({ saving: false });
    }
  }
  async saveThemePreference(userId: UserId, value: ThemePreference): Promise<void> {
    const preferences = await this.saveTheme.execute(userId, value, this.state().preferences);
    this.patch({ preferences });
    this.theme.setPreference(value);
  }
  async saveAccentPalette(userId: UserId, value: AccentPalettePreference): Promise<void> {
    const preferences = await this.saveAccent.execute(userId, value);
    this.patch({ preferences });
    this.theme.setPalette(value);
  }
  clear(): void {
    this.loadedUser = undefined;
    this.state.set({
      status: 'idle',
      profile: null,
      preferences: null,
      saving: false,
      error: null,
    });
    this.theme.setPreference('system');
    this.theme.setPalette('green');
  }
  private patch(partial: Partial<ReturnType<typeof this.state>>): void {
    this.state.update((value) => ({ ...value, ...partial }));
  }
}
