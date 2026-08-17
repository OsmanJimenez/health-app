import { UserId } from '../../user/value-objects/ids';
import { UserPreferences, UserProfile } from '../entities/user-profile';
export interface UserProfileRepository {
  findByUserId(userId: UserId): Promise<UserProfile | null>;
  create(profile: UserProfile): Promise<UserProfile>;
  update(profile: UserProfile): Promise<UserProfile>;
}
export interface UserPreferencesRepository {
  findByUserId(userId: UserId): Promise<UserPreferences | null>;
  save(preferences: UserPreferences): Promise<UserPreferences>;
}
