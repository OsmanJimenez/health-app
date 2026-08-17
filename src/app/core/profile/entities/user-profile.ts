import { ValidationError } from '../../common/errors/validation.error';
import { LocalDate } from '../../common/types/date-utils';
import { UserId } from '../../user/value-objects/ids';

export type UnitSystem = 'metric' | 'imperial';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
export type PrimaryHealthGoal =
  'maintainWeight' | 'loseWeight' | 'gainWeight' | 'gainMuscle' | 'improveHabits';
export type ThemePreference = 'system' | 'light' | 'dark';
export type AccentPalettePreference =
  | 'green'
  | 'teal'
  | 'cyan'
  | 'blue'
  | 'indigo'
  | 'violet'
  | 'magenta'
  | 'rose'
  | 'coral'
  | 'orange'
  | 'amber'
  | 'lime';
export interface DashboardWidgetPreferenceData {
  readonly id: string;
  readonly visible: boolean;
  readonly size: string;
}
export class UserHeight {
  private constructor(readonly centimeters: number) {}
  static create(value: number): UserHeight {
    if (!Number.isFinite(value) || value < 50 || value > 300)
      throw new ValidationError('INVALID_HEIGHT', 'Height must be between 50 and 300 cm');
    return new UserHeight(value);
  }
}
export class UserWeight {
  private constructor(readonly kilograms: number) {}
  static create(value: number): UserWeight {
    if (!Number.isFinite(value) || value < 20 || value > 500)
      throw new ValidationError('INVALID_WEIGHT', 'Weight must be between 20 and 500 kg');
    return new UserWeight(value);
  }
}
export interface UserProfile {
  readonly userId: UserId;
  readonly displayName: string;
  readonly biography?: string;
  readonly birthDate?: LocalDate;
  readonly height?: UserHeight;
  readonly weight?: UserWeight;
  readonly unitSystem: UnitSystem;
  readonly activityLevel: ActivityLevel;
  readonly primaryGoal: PrimaryHealthGoal;
  readonly onboardingCompleted: boolean;
  readonly onboardingCompletedAt?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}
export interface UserPreferences {
  readonly userId: UserId;
  readonly themePreference: ThemePreference;
  readonly accentPalette: AccentPalettePreference;
  readonly dashboardWidgets: readonly DashboardWidgetPreferenceData[];
  readonly createdAt: string;
  readonly updatedAt: string;
}
export type OnboardingStatus =
  | { readonly status: 'required'; readonly profile: UserProfile | null }
  | { readonly status: 'completed'; readonly profile: UserProfile };
export interface ProfileInput {
  readonly displayName: string;
  readonly biography?: string;
  readonly birthDate?: LocalDate;
  readonly height?: UserHeight;
  readonly weight?: UserWeight;
  readonly unitSystem: UnitSystem;
  readonly activityLevel: ActivityLevel;
  readonly primaryGoal: PrimaryHealthGoal;
}
export function validateProfile(profile: UserProfile): UserProfile {
  const name = profile.displayName.trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 80)
    throw new ValidationError(
      'INVALID_DISPLAY_NAME',
      'Display name must contain 2 to 80 characters',
    );
  if (profile.biography && profile.biography.length > 240)
    throw new ValidationError('INVALID_BIOGRAPHY', 'Biography exceeds 240 characters');
  if (profile.onboardingCompleted !== Boolean(profile.onboardingCompletedAt))
    throw new ValidationError('INVALID_ONBOARDING_STATE', 'Onboarding timestamp is inconsistent');
  return { ...profile, displayName: name, biography: profile.biography?.trim() || undefined };
}
export const poundsToKilograms = (pounds: number): number =>
  Math.round(pounds * 0.45359237 * 100) / 100;
export const feetInchesToCentimeters = (feet: number, inches: number): number =>
  Math.round((feet * 12 + inches) * 2.54 * 100) / 100;
