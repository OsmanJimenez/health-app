import {
  AuthCallbackResult,
  AuthenticatedUser,
  AuthenticationEvent,
  EmailAddress,
  PasswordPolicy,
  SignUpResult,
} from '../models/auth.models';
import { AuthRepository, AuthSubscription } from '../repositories/auth.repository';

export class SignUpUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(email: string, password: string): Promise<SignUpResult> {
    PasswordPolicy.validate(password);
    return this.repo.signUp({ email: EmailAddress.create(email), password });
  }
}
export class SignInUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(email: string, password: string): Promise<AuthenticatedUser> {
    return this.repo.signIn({ email: EmailAddress.create(email), password });
  }
}
export class SignOutUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(): Promise<void> {
    return this.repo.signOut();
  }
}
export class GetCurrentUserUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(): Promise<AuthenticatedUser | null> {
    return this.repo.getCurrentUser();
  }
}
export class RequestPasswordResetUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(email: string): Promise<void> {
    return this.repo.requestPasswordReset(EmailAddress.create(email));
  }
}
export class UpdatePasswordUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(password: string): Promise<void> {
    PasswordPolicy.validate(password);
    return this.repo.updatePassword(password);
  }
}
export class ResendSignUpConfirmationUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(email: string): Promise<void> {
    return this.repo.resendSignUpConfirmation(EmailAddress.create(email));
  }
}
export class HandleAuthCallbackUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(url: string): Promise<AuthCallbackResult> {
    return this.repo.handleAuthCallback(url);
  }
}
export class SubscribeToAuthenticationUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute(listener: (event: AuthenticationEvent) => void): AuthSubscription {
    return this.repo.subscribe(listener);
  }
}
