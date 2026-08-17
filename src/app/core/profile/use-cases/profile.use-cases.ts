import { Clock } from '../../common/contracts/clock';
import { NotFoundError } from '../../common/errors/not-found.error';
import { UserId } from '../../user/value-objects/ids';
import {
  AccentPalettePreference,
  DashboardWidgetPreferenceData,
  OnboardingStatus,
  ProfileInput,
  ThemePreference,
  UserPreferences,
  UserProfile,
  validateProfile,
} from '../entities/user-profile';
import {
  UserPreferencesRepository,
  UserProfileRepository,
} from '../repositories/profile.repositories';
export class GetUserProfileUseCase {
  constructor(private readonly repo: UserProfileRepository) {}
  execute(userId: UserId) {
    return this.repo.findByUserId(userId);
  }
}
export class GetOnboardingStatusUseCase {
  constructor(private readonly repo: UserProfileRepository) {}
  async execute(userId: UserId): Promise<OnboardingStatus> {
    const profile = await this.repo.findByUserId(userId);
    return profile?.onboardingCompleted
      ? { status: 'completed', profile }
      : { status: 'required', profile };
  }
}
export class CreateUserProfileUseCase {
  constructor(
    private readonly repo: UserProfileRepository,
    private readonly preferences: UserPreferencesRepository,
    private readonly clock: Clock,
  ) {}
  async execute(userId: UserId, input: ProfileInput): Promise<UserProfile> {
    if (input.birthDate && input.birthDate > this.clock.now().slice(0, 10))
      throw new Error('Birth date cannot be in the future');
    if (await this.repo.findByUserId(userId)) throw new Error('User profile already exists');
    const now = this.clock.now();
    const profile = validateProfile({
      ...input,
      userId,
      onboardingCompleted: false,
      createdAt: now,
      updatedAt: now,
    });
    const created = await this.repo.create(profile);
    await this.preferences.save({
      userId,
      themePreference: 'system',
      accentPalette: 'green',
      dashboardWidgets: [],
      createdAt: now,
      updatedAt: now,
    });
    return created;
  }
}
export class UpdateUserProfileUseCase {
  constructor(
    private readonly repo: UserProfileRepository,
    private readonly clock: Clock,
  ) {}
  async execute(userId: UserId, input: ProfileInput): Promise<UserProfile> {
    if (input.birthDate && input.birthDate > this.clock.now().slice(0, 10))
      throw new Error('Birth date cannot be in the future');
    const current = await this.repo.findByUserId(userId);
    if (!current) throw new NotFoundError('PROFILE_NOT_FOUND', 'User profile does not exist');
    return this.repo.update(
      validateProfile({ ...current, ...input, userId, updatedAt: this.clock.now() }),
    );
  }
}
export class CompleteOnboardingUseCase {
  constructor(
    private readonly repo: UserProfileRepository,
    private readonly clock: Clock,
  ) {}
  async execute(userId: UserId): Promise<UserProfile> {
    const current = await this.repo.findByUserId(userId);
    if (!current) throw new NotFoundError('PROFILE_NOT_FOUND', 'User profile does not exist');
    if (current.onboardingCompleted) return current;
    const now = this.clock.now();
    return this.repo.update(
      validateProfile({
        ...current,
        onboardingCompleted: true,
        onboardingCompletedAt: now,
        updatedAt: now,
      }),
    );
  }
}
export class GetUserPreferencesUseCase {
  constructor(private readonly repo: UserPreferencesRepository) {}
  execute(userId: UserId) {
    return this.repo.findByUserId(userId);
  }
}
export class SaveThemePreferenceUseCase {
  constructor(
    private readonly repo: UserPreferencesRepository,
    private readonly clock: Clock,
  ) {}
  async execute(
    userId: UserId,
    themePreference: ThemePreference,
    cached?: UserPreferences | null,
  ) {
    const persisted = await this.repo.findByUserId(userId);
    const existing = persisted ?? cached;
    const now = this.clock.now();
    return this.repo.save({
      userId,
      themePreference,
      accentPalette: existing?.accentPalette ?? 'green',
      dashboardWidgets: existing?.dashboardWidgets ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
  }
}

export class SaveAccentPaletteUseCase {
  constructor(
    private readonly repo: UserPreferencesRepository,
    private readonly clock: Clock,
  ) {}
  async execute(userId: UserId, accentPalette: AccentPalettePreference) {
    const existing = await this.repo.findByUserId(userId);
    const now = this.clock.now();
    return this.repo.save({
      userId,
      themePreference: existing?.themePreference ?? 'system',
      accentPalette,
      dashboardWidgets: existing?.dashboardWidgets ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
  }
}

export class SaveDashboardPreferencesUseCase {
  constructor(
    private readonly repo: UserPreferencesRepository,
    private readonly clock: Clock,
  ) {}
  async execute(userId: UserId, dashboardWidgets: readonly DashboardWidgetPreferenceData[]) {
    const existing = await this.repo.findByUserId(userId);
    const now = this.clock.now();
    return this.repo.save({
      userId,
      themePreference: existing?.themePreference ?? 'system',
      accentPalette: existing?.accentPalette ?? 'green',
      dashboardWidgets,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
  }
}
