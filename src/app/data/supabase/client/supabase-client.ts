import { InjectionToken } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

import { SupabaseConfig } from '../config/supabase.config';
import { Database } from '../types/database.types';

export type TypedSupabaseClient = SupabaseClient<Database>;
export const SUPABASE_CLIENT = new InjectionToken<TypedSupabaseClient>('SUPABASE_CLIENT');

export function createSupabaseClient(config: SupabaseConfig): TypedSupabaseClient {
  if (!config.url.trim() || !config.publishableKey.trim()) {
    throw new Error('Supabase configuration requires a URL and publishable key');
  }
  return createClient<Database>(config.url, config.publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // AuthCallbackPageComponent processes PKCE and token-hash callbacks in one
      // place. Automatic detection would race it and can consume a code twice.
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  });
}
