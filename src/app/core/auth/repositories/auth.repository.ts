import {
  AuthCallbackResult,
  AuthenticatedUser,
  AuthenticationEvent,
  EmailAddress,
  SignInCredentials,
  SignUpCredentials,
  SignUpResult,
} from '../models/auth.models';

export interface AuthSubscription {
  unsubscribe(): void;
}
export interface AuthRepository {
  signUp(credentials: SignUpCredentials): Promise<SignUpResult>;
  signIn(credentials: SignInCredentials): Promise<AuthenticatedUser>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<AuthenticatedUser | null>;
  requestPasswordReset(email: EmailAddress): Promise<void>;
  updatePassword(newPassword: string): Promise<void>;
  resendSignUpConfirmation(email: EmailAddress): Promise<void>;
  handleAuthCallback(callbackUrl: string): Promise<AuthCallbackResult>;
  subscribe(listener: (event: AuthenticationEvent) => void): AuthSubscription;
}
