import { Injectable, inject } from '@angular/core';

import { AuthenticationCallbackError, SessionExpiredError } from '@core/auth/errors/auth.errors';
import {
  AuthCallbackResult,
  AuthenticatedUser,
  AuthenticationEvent,
  EmailAddress,
  SignInCredentials,
  SignUpCredentials,
  SignUpResult,
} from '@core/auth/models/auth.models';
import { AuthRepository, AuthSubscription } from '@core/auth/repositories/auth.repository';

import { SupabaseAuthCallbackParser } from '../callbacks/auth-callback.parser';
import { SupabaseAuthDatasource } from '../datasources/supabase-auth.datasource';
import { SupabaseAuthErrorMapper } from '../errors/supabase-auth-error.mapper';
import { SupabaseAuthUserMapper } from '../mappers/supabase-auth-user.mapper';

@Injectable()
export class SupabaseAuthRepository implements AuthRepository {
  private readonly datasource = inject(SupabaseAuthDatasource);
  private readonly parser = inject(SupabaseAuthCallbackParser);
  async signUp(credentials: SignUpCredentials): Promise<SignUpResult> {
    const { data, error } = await this.datasource.signUp(
      credentials.email.value,
      credentials.password,
    );
    if (error) throw SupabaseAuthErrorMapper.map(error, 'signUp');
    if (!data.user) throw new AuthenticationCallbackError();
    return data.session
      ? { status: 'authenticated', user: SupabaseAuthUserMapper.toDomain(data.user) }
      : { status: 'confirmationRequired', email: credentials.email };
  }
  async signIn(credentials: SignInCredentials): Promise<AuthenticatedUser> {
    const { data, error } = await this.datasource.signIn(
      credentials.email.value,
      credentials.password,
    );
    if (error) throw SupabaseAuthErrorMapper.map(error, 'signIn');
    return SupabaseAuthUserMapper.toDomain(data.user);
  }
  async signOut(): Promise<void> {
    const { error } = await this.datasource.signOut();
    if (error) throw SupabaseAuthErrorMapper.map(error, 'signOut');
  }
  async getCurrentUser(): Promise<AuthenticatedUser | null> {
    const session = await this.datasource.getSession();
    if (session.error) throw SupabaseAuthErrorMapper.map(session.error, 'getSession');
    if (!session.data.session) return null;
    const result = await this.datasource.getUser();
    if (result.error) {
      const mapped = SupabaseAuthErrorMapper.map(result.error, 'getUser');
      if (mapped instanceof SessionExpiredError) {
        await this.datasource.signOut();
        return null;
      }
      throw mapped;
    }
    return SupabaseAuthUserMapper.toDomain(result.data.user);
  }
  async requestPasswordReset(email: EmailAddress): Promise<void> {
    const { error } = await this.datasource.resetPassword(email.value);
    if (error) throw SupabaseAuthErrorMapper.map(error, 'passwordReset');
  }
  async updatePassword(password: string): Promise<void> {
    const { error } = await this.datasource.updatePassword(password);
    if (error) throw SupabaseAuthErrorMapper.map(error, 'updatePassword');
  }
  async resendSignUpConfirmation(email: EmailAddress): Promise<void> {
    const { error } = await this.datasource.resend(email.value);
    if (error) throw SupabaseAuthErrorMapper.map(error, 'resend');
  }
  async handleAuthCallback(callbackUrl: string): Promise<AuthCallbackResult> {
    const parsed = this.parser.parse(callbackUrl);
    let user;
    if (parsed.code) {
      const result = await this.datasource.exchangeCode(parsed.code);
      if (result.error) throw SupabaseAuthErrorMapper.map(result.error, 'callback');
      user = result.data.user;
    } else if (parsed.accessToken && parsed.refreshToken) {
      const result = await this.datasource.setSession(parsed.accessToken, parsed.refreshToken);
      if (result.error) throw SupabaseAuthErrorMapper.map(result.error, 'callback');
      user = result.data.user;
    } else if (parsed.tokenHash) {
      const result = await this.datasource.verifyTokenHash(
        parsed.tokenHash,
        parsed.type === 'recovery' || parsed.flow === 'recovery' ? 'recovery' : 'email',
      );
      if (result.error) throw SupabaseAuthErrorMapper.map(result.error, 'callback');
      user = result.data.user;
    } else throw new AuthenticationCallbackError();
    if (!user) throw new SessionExpiredError();
    const mapped = SupabaseAuthUserMapper.toDomain(user);
    return parsed.flow === 'recovery' || parsed.type === 'recovery'
      ? { type: 'passwordRecovery', user: mapped }
      : parsed.type === 'signup'
        ? { type: 'emailConfirmed', user: mapped }
        : { type: 'authenticated', user: mapped };
  }
  subscribe(listener: (event: AuthenticationEvent) => void): AuthSubscription {
    const subscription = this.datasource.subscribe((event, session) => {
      const user = session?.user ? SupabaseAuthUserMapper.toDomain(session.user) : null;
      if (event === 'INITIAL_SESSION') listener({ type: 'initialSession', user });
      else if (event === 'SIGNED_OUT') listener({ type: 'signedOut' });
      else if (event === 'PASSWORD_RECOVERY' && user) listener({ type: 'passwordRecovery', user });
      else if (event === 'SIGNED_IN' && user) listener({ type: 'signedIn', user });
      else if (event === 'TOKEN_REFRESHED' && user) listener({ type: 'tokenRefreshed', user });
      else if (event === 'USER_UPDATED' && user) listener({ type: 'userUpdated', user });
    });
    return { unsubscribe: () => subscription.unsubscribe() };
  }
}
