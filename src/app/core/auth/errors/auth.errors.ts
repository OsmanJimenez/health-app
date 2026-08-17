import { DomainError } from '../../common/errors/domain.error';

class AuthError extends DomainError {}
export class InvalidCredentialsError extends AuthError {
  constructor() {
    super('INVALID_CREDENTIALS', 'Authentication credentials are invalid');
  }
}
export class EmailNotConfirmedError extends AuthError {
  constructor() {
    super('EMAIL_NOT_CONFIRMED', 'Email confirmation is required');
  }
}
export class EmailAlreadyRegisteredError extends AuthError {
  constructor() {
    super('EMAIL_ALREADY_REGISTERED', 'Email cannot be registered');
  }
}
export class PasswordPolicyError extends AuthError {
  constructor() {
    super('PASSWORD_POLICY', 'Password does not satisfy policy');
  }
}
export class PasswordRecoveryRequiredError extends AuthError {
  constructor() {
    super('PASSWORD_RECOVERY_REQUIRED', 'A password recovery session is required');
  }
}
export class AuthenticationUnavailableError extends AuthError {
  constructor() {
    super('AUTHENTICATION_UNAVAILABLE', 'Authentication service is unavailable');
  }
}
export class AuthenticationCallbackError extends AuthError {
  constructor() {
    super('AUTH_CALLBACK_INVALID', 'Authentication callback is invalid or expired');
  }
}
export class AuthenticationRateLimitError extends AuthError {
  constructor() {
    super('AUTH_RATE_LIMIT', 'Authentication rate limit reached');
  }
}
export class SessionExpiredError extends AuthError {
  constructor() {
    super('SESSION_EXPIRED', 'Authentication session is missing or expired');
  }
}
