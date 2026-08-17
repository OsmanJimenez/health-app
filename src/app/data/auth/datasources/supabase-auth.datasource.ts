import { Injectable, inject } from '@angular/core';
import { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

import { SUPABASE_CLIENT } from '../../supabase/client/supabase-client';
import { AuthRedirectUrlResolver } from '../callbacks/auth-redirect-url.resolver';

@Injectable()
export class SupabaseAuthDatasource {
  private readonly client = inject(SUPABASE_CLIENT);
  private readonly redirects = inject(AuthRedirectUrlResolver);
  signUp(email: string, password: string) {
    return this.client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: this.redirects.callback() },
    });
  }
  signIn(email: string, password: string) {
    return this.client.auth.signInWithPassword({ email, password });
  }
  signOut() {
    return this.client.auth.signOut({ scope: 'local' });
  }
  getSession() {
    return this.client.auth.getSession();
  }
  getUser() {
    return this.client.auth.getUser();
  }
  resetPassword(email: string) {
    return this.client.auth.resetPasswordForEmail(email, {
      redirectTo: this.redirects.callback('recovery'),
    });
  }
  updatePassword(password: string) {
    return this.client.auth.updateUser({ password });
  }
  resend(email: string) {
    return this.client.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: this.redirects.callback() },
    });
  }
  exchangeCode(code: string) {
    return this.client.auth.exchangeCodeForSession(code);
  }
  setSession(accessToken: string, refreshToken: string) {
    return this.client.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  }
  verifyTokenHash(tokenHash: string, type: 'email' | 'recovery') {
    return this.client.auth.verifyOtp({ token_hash: tokenHash, type });
  }
  subscribe(listener: (event: AuthChangeEvent, session: Session | null) => void) {
    return this.client.auth.onAuthStateChange(listener).data.subscription;
  }
}
export interface SupabaseAuthResponse {
  readonly user: User | null;
  readonly session: Session | null;
}
