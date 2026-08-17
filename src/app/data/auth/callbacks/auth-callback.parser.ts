import { AuthenticationCallbackError } from '@core/auth/errors/auth.errors';

export interface ParsedAuthCallback {
  readonly code?: string;
  readonly accessToken?: string;
  readonly refreshToken?: string;
  readonly tokenHash?: string;
  readonly type?: string;
  readonly flow?: string;
}
export class SupabaseAuthCallbackParser {
  parse(callbackUrl: string): ParsedAuthCallback {
    let url: URL;
    try {
      url = new URL(callbackUrl);
    } catch {
      throw new AuthenticationCallbackError();
    }
    const native =
      url.protocol === 'com.atomix.healthapp:' &&
      url.hostname === 'auth' &&
      url.pathname === '/callback';
    const web =
      ['http:', 'https:'].includes(url.protocol) &&
      ['localhost', '127.0.0.1'].includes(url.hostname) &&
      url.pathname === '/auth/callback';
    if (!native && !web) throw new AuthenticationCallbackError();
    const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
    const get = (name: string): string | undefined =>
      url.searchParams.get(name) ?? hash.get(name) ?? undefined;
    if (get('error') || get('error_code')) throw new AuthenticationCallbackError();
    return {
      code: get('code'),
      accessToken: get('access_token'),
      refreshToken: get('refresh_token'),
      tokenHash: get('token_hash'),
      type: get('type'),
      flow: get('flow'),
    };
  }
}
