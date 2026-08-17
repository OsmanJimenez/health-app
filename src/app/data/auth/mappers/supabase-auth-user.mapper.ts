import { User } from '@supabase/supabase-js';

import { AuthenticationCallbackError } from '@core/auth/errors/auth.errors';
import { AuthenticatedUser, EmailAddress } from '@core/auth/models/auth.models';
import { UserId } from '@core/user/value-objects/ids';

export class SupabaseAuthUserMapper {
  static toDomain(user: User): AuthenticatedUser {
    if (!user.email) throw new AuthenticationCallbackError();
    return {
      id: UserId.create(user.id),
      email: EmailAddress.create(user.email),
      emailConfirmed: Boolean(user.email_confirmed_at),
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    };
  }
}
