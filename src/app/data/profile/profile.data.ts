import { Injectable, inject } from '@angular/core';

import { toLocalDate } from '@core/common/types/date-utils';
import {
  AccentPalettePreference,
  DashboardWidgetPreferenceData,
  ActivityLevel,
  PrimaryHealthGoal,
  ThemePreference,
  UnitSystem,
  UserHeight,
  UserPreferences,
  UserProfile,
  UserWeight,
  validateProfile,
} from '@core/profile/entities/user-profile';
import {
  UserPreferencesRepository,
  UserProfileRepository,
} from '@core/profile/repositories/profile.repositories';
import { UserId } from '@core/user/value-objects/ids';

import { SUPABASE_CLIENT } from '../supabase/client/supabase-client';
import { SupabaseErrorMapper } from '../supabase/errors/supabase-error.mapper';
import { Database } from '../supabase/types/database.types';
type ProfileRow = Database['public']['Tables']['user_profiles']['Row'];
type ProfileInsert = Database['public']['Tables']['user_profiles']['Insert'];
type ProfileUpdate = Database['public']['Tables']['user_profiles']['Update'];
type PreferencesRow = Database['public']['Tables']['user_preferences']['Row'];
const activities: readonly ActivityLevel[] = [
  'sedentary',
  'light',
  'moderate',
  'active',
  'veryActive',
];
const goals: readonly PrimaryHealthGoal[] = [
  'maintainWeight',
  'loseWeight',
  'gainWeight',
  'gainMuscle',
  'improveHabits',
];
const units: readonly UnitSystem[] = ['metric', 'imperial'];
const themes: readonly ThemePreference[] = ['system', 'light', 'dark'];
const palettes: readonly AccentPalettePreference[] = [
  'green',
  'teal',
  'cyan',
  'blue',
  'indigo',
  'violet',
  'magenta',
  'rose',
  'coral',
  'orange',
  'amber',
  'lime',
];
export class UserProfileMapper {
  static toDomain(row: ProfileRow): UserProfile {
    if (
      !activities.includes(row.activity_level as ActivityLevel) ||
      !goals.includes(row.primary_goal as PrimaryHealthGoal) ||
      !units.includes(row.unit_system as UnitSystem)
    )
      throw new Error('Invalid profile persistence value');
    return validateProfile({
      userId: UserId.create(row.user_id),
      displayName: row.display_name,
      biography: row.biography ?? undefined,
      birthDate: row.birth_date ? toLocalDate(row.birth_date) : undefined,
      height: row.height_cm === null ? undefined : UserHeight.create(row.height_cm),
      weight: row.weight_kg === null ? undefined : UserWeight.create(row.weight_kg),
      unitSystem: row.unit_system as UnitSystem,
      activityLevel: row.activity_level as ActivityLevel,
      primaryGoal: row.primary_goal as PrimaryHealthGoal,
      onboardingCompleted: row.onboarding_completed_at !== null,
      onboardingCompletedAt: row.onboarding_completed_at ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  }
  static insert(p: UserProfile): ProfileInsert {
    return {
      user_id: p.userId.value,
      display_name: p.displayName,
      biography: p.biography ?? null,
      birth_date: p.birthDate ?? null,
      height_cm: p.height?.centimeters ?? null,
      weight_kg: p.weight?.kilograms ?? null,
      unit_system: p.unitSystem,
      activity_level: p.activityLevel,
      primary_goal: p.primaryGoal,
      onboarding_completed_at: p.onboardingCompletedAt ?? null,
      created_at: p.createdAt,
      updated_at: p.updatedAt,
    };
  }
  static update(p: UserProfile): ProfileUpdate {
    return {
      display_name: p.displayName,
      biography: p.biography ?? null,
      birth_date: p.birthDate ?? null,
      height_cm: p.height?.centimeters ?? null,
      weight_kg: p.weight?.kilograms ?? null,
      unit_system: p.unitSystem,
      activity_level: p.activityLevel,
      primary_goal: p.primaryGoal,
      onboarding_completed_at: p.onboardingCompletedAt ?? null,
      updated_at: p.updatedAt,
    };
  }
}
export class UserPreferencesMapper {
  static toDomain(row: PreferencesRow): UserPreferences {
    if (!themes.includes(row.theme_preference as ThemePreference))
      throw new Error('Invalid theme preference');
    const accentPalette = palettes.includes(row.accent_palette as AccentPalettePreference)
      ? (row.accent_palette as AccentPalettePreference)
      : 'green';
    return {
      userId: UserId.create(row.user_id),
      themePreference: row.theme_preference as ThemePreference,
      accentPalette,
      dashboardWidgets: this.dashboardWidgets(row.dashboard_configuration),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private static dashboardWidgets(value: unknown): readonly DashboardWidgetPreferenceData[] {
    if (!Array.isArray(value)) return [];
    return value.reduce<DashboardWidgetPreferenceData[]>((widgets, item: unknown) => {
      if (
        typeof item !== 'object' ||
        item === null ||
        typeof (item as Record<string, unknown>)['id'] !== 'string' ||
        typeof (item as Record<string, unknown>)['visible'] !== 'boolean' ||
        typeof (item as Record<string, unknown>)['size'] !== 'string'
      )
        return widgets;
      widgets.push({
        id: (item as Record<string, unknown>)['id'] as string,
        visible: (item as Record<string, unknown>)['visible'] as boolean,
        size: (item as Record<string, unknown>)['size'] as string,
      });
      return widgets;
    }, []);
  }
}
@Injectable()
export class SupabaseUserProfileDatasource {
  private readonly client = inject(SUPABASE_CLIENT);
  async find(userId: string) {
    const { data, error } = await this.client
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw SupabaseErrorMapper.map(error, 'get profile');
    return data;
  }
  async insert(value: ProfileInsert) {
    const { data, error } = await this.client.from('user_profiles').insert(value).select().single();
    if (error) throw SupabaseErrorMapper.map(error, 'create profile');
    return data;
  }
  async update(userId: string, value: ProfileUpdate) {
    const { data, error } = await this.client
      .from('user_profiles')
      .update(value)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw SupabaseErrorMapper.map(error, 'update profile');
    return data;
  }
}
@Injectable()
export class SupabaseUserPreferencesDatasource {
  private readonly client = inject(SUPABASE_CLIENT);
  async find(userId: string) {
    const { data, error } = await this.client
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw SupabaseErrorMapper.map(error, 'get preferences');
    return data;
  }
  async save(value: UserPreferences) {
    const { data, error } = await this.client
      .from('user_preferences')
      .upsert(
        {
          user_id: value.userId.value,
          theme_preference: value.themePreference,
          accent_palette: value.accentPalette,
          dashboard_configuration: value.dashboardWidgets.map(({ id, visible, size }) => ({
            id,
            visible,
            size,
          })),
          created_at: value.createdAt,
          updated_at: value.updatedAt,
        },
        { onConflict: 'user_id' },
      )
      .select()
      .single();
    if (error) throw SupabaseErrorMapper.map(error, 'save preferences');
    return data;
  }
}
@Injectable()
export class SupabaseUserProfileRepository implements UserProfileRepository {
  private readonly source = inject(SupabaseUserProfileDatasource);
  async findByUserId(id: UserId) {
    const row = await this.source.find(id.value);
    return row ? UserProfileMapper.toDomain(row) : null;
  }
  async create(profile: UserProfile) {
    return UserProfileMapper.toDomain(await this.source.insert(UserProfileMapper.insert(profile)));
  }
  async update(profile: UserProfile) {
    return UserProfileMapper.toDomain(
      await this.source.update(profile.userId.value, UserProfileMapper.update(profile)),
    );
  }
}
@Injectable()
export class SupabaseUserPreferencesRepository implements UserPreferencesRepository {
  private readonly source = inject(SupabaseUserPreferencesDatasource);
  async findByUserId(id: UserId) {
    const row = await this.source.find(id.value);
    return row ? UserPreferencesMapper.toDomain(row) : null;
  }
  async save(value: UserPreferences) {
    return UserPreferencesMapper.toDomain(await this.source.save(value));
  }
}
