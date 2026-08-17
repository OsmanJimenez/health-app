import { ValidationError } from '../../common/errors/validation.error';
import { UserId } from '../../user/value-objects/ids';

export class EmailAddress {
  private constructor(readonly value: string) {}
  static create(raw: string): EmailAddress {
    const value = raw.trim().toLowerCase();
    if (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new ValidationError('INVALID_EMAIL', 'Email address has an invalid format', 'email');
    }
    return new EmailAddress(value);
  }
}
export interface AuthenticatedUser {
  readonly id: UserId;
  readonly email: EmailAddress;
  readonly emailConfirmed: boolean;
  readonly createdAt: string;
  readonly updatedAt?: string;
}
export interface SignInCredentials {
  readonly email: EmailAddress;
  readonly password: string;
}
export interface SignUpCredentials {
  readonly email: EmailAddress;
  readonly password: string;
}
export type SignUpResult =
  | { readonly status: 'confirmationRequired'; readonly email: EmailAddress }
  | { readonly status: 'authenticated'; readonly user: AuthenticatedUser };
export type AuthenticationStatus =
  'initializing' | 'anonymous' | 'authenticated' | 'passwordRecovery' | 'error';
export type AuthenticationEvent =
  | { readonly type: 'initialSession'; readonly user: AuthenticatedUser | null }
  | { readonly type: 'signedIn'; readonly user: AuthenticatedUser }
  | { readonly type: 'signedOut' }
  | { readonly type: 'passwordRecovery'; readonly user: AuthenticatedUser }
  | { readonly type: 'tokenRefreshed'; readonly user: AuthenticatedUser }
  | { readonly type: 'userUpdated'; readonly user: AuthenticatedUser };
export type AuthCallbackResult =
  | { readonly type: 'authenticated'; readonly user: AuthenticatedUser }
  | { readonly type: 'emailConfirmed'; readonly user: AuthenticatedUser }
  | { readonly type: 'passwordRecovery'; readonly user: AuthenticatedUser };

export class PasswordPolicy {
  static validate(password: string): void {
    if (password.length < 8 || password.length > 72 || !password.trim()) {
      throw new ValidationError(
        'PASSWORD_POLICY',
        'Password must contain between 8 and 72 characters',
        'password',
      );
    }
  }
}
