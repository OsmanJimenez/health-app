import { ValidationError } from '../../common/errors/validation.error';
import { UserId } from '../value-objects/ids';

/** Minimal authenticated domain user. Profile and authentication details stay outside core. */
export interface User {
  readonly id: UserId;
  readonly displayName?: string;
  readonly active: boolean;
}

export function createUser(user: User): User {
  const displayName = user.displayName?.trim();
  if (user.displayName !== undefined && !displayName) {
    throw new ValidationError('INVALID_USER_DISPLAY_NAME', 'Display name cannot be blank');
  }
  return { ...user, displayName };
}
