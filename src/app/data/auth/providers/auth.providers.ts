import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import {
  GetCurrentUserUseCase,
  HandleAuthCallbackUseCase,
  RequestPasswordResetUseCase,
  ResendSignUpConfirmationUseCase,
  SignInUseCase,
  SignOutUseCase,
  SignUpUseCase,
  SubscribeToAuthenticationUseCase,
  UpdatePasswordUseCase,
} from '@core/auth/use-cases/auth.use-cases';

import { SupabaseAuthCallbackParser } from '../callbacks/auth-callback.parser';
import { AuthRedirectUrlResolver } from '../callbacks/auth-redirect-url.resolver';
import { SupabaseAuthDatasource } from '../datasources/supabase-auth.datasource';
import { SupabaseAuthRepository } from '../repositories/supabase-auth.repository';

export function provideSupabaseAuth(): EnvironmentProviders {
  const useCase = <T>(factory: (repository: SupabaseAuthRepository) => T) => ({
    useFactory: factory,
    deps: [SupabaseAuthRepository],
  });
  return makeEnvironmentProviders([
    AuthRedirectUrlResolver,
    SupabaseAuthCallbackParser,
    SupabaseAuthDatasource,
    SupabaseAuthRepository,
    { provide: SignUpUseCase, ...useCase((repo) => new SignUpUseCase(repo)) },
    { provide: SignInUseCase, ...useCase((repo) => new SignInUseCase(repo)) },
    { provide: SignOutUseCase, ...useCase((repo) => new SignOutUseCase(repo)) },
    { provide: GetCurrentUserUseCase, ...useCase((repo) => new GetCurrentUserUseCase(repo)) },
    {
      provide: RequestPasswordResetUseCase,
      ...useCase((repo) => new RequestPasswordResetUseCase(repo)),
    },
    { provide: UpdatePasswordUseCase, ...useCase((repo) => new UpdatePasswordUseCase(repo)) },
    {
      provide: ResendSignUpConfirmationUseCase,
      ...useCase((repo) => new ResendSignUpConfirmationUseCase(repo)),
    },
    {
      provide: HandleAuthCallbackUseCase,
      ...useCase((repo) => new HandleAuthCallbackUseCase(repo)),
    },
    {
      provide: SubscribeToAuthenticationUseCase,
      ...useCase((repo) => new SubscribeToAuthenticationUseCase(repo)),
    },
  ]);
}
