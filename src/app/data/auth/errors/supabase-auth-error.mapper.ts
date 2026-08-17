import { AuthError } from '@supabase/supabase-js';

import {
  AuthenticationCallbackError,
  AuthenticationRateLimitError,
  AuthenticationUnavailableError,
  EmailAlreadyRegisteredError,
  EmailNotConfirmedError,
  InvalidCredentialsError,
  PasswordPolicyError,
  SessionExpiredError,
} from '@core/auth/errors/auth.errors';

export class SupabaseAuthErrorMapper {
  static map(error: AuthError, operation: string): Error {
    const code = error.code ?? '';
    if (code === 'invalid_credentials') return new InvalidCredentialsError();
    if (code === 'email_not_confirmed') return new EmailNotConfirmedError();
    if (code === 'user_already_exists') return new EmailAlreadyRegisteredError();
    if (code === 'weak_password') return new PasswordPolicyError();
    if (code === 'over_email_send_rate_limit' || error.status === 429)
      return new AuthenticationRateLimitError();
    if (
      code === 'session_not_found' ||
      code === 'refresh_token_not_found' ||
      code === 'refresh_token_already_used' ||
      code === 'user_not_found' ||
      code === 'bad_jwt' ||
      code === 'invalid_jwt'
    )
      return new SessionExpiredError();
    if (operation === 'callback') return new AuthenticationCallbackError();
    return new AuthenticationUnavailableError();
  }
}
