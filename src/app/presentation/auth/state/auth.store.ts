import { Injectable, computed, inject, signal } from '@angular/core';

import {
  AuthenticationCallbackError,
  AuthenticationRateLimitError,
  AuthenticationUnavailableError,
  EmailNotConfirmedError,
  InvalidCredentialsError,
  PasswordPolicyError,
} from '@core/auth/errors/auth.errors';
import {
  AuthenticatedUser,
  AuthenticationStatus,
  SignUpResult,
} from '@core/auth/models/auth.models';
import { AuthSubscription } from '@core/auth/repositories/auth.repository';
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

type AuthAction =
  | 'signIn'
  | 'signUp'
  | 'signOut'
  | 'passwordReset'
  | 'resendConfirmation'
  | 'updatePassword'
  | 'callback'
  | null;
export interface AuthPresentationError {
  readonly message: string;
  readonly canResendConfirmation: boolean;
}
interface AuthViewState {
  readonly status: AuthenticationStatus;
  readonly user: AuthenticatedUser | null;
  readonly loadingAction: AuthAction;
  readonly error: AuthPresentationError | null;
}

@Injectable()
export class AuthStore {
  private readonly state = signal<AuthViewState>({
    status: 'initializing',
    user: null,
    loadingAction: null,
    error: null,
  });
  private readonly getCurrent = inject(GetCurrentUserUseCase);
  private readonly subscribeUseCase = inject(SubscribeToAuthenticationUseCase);
  private readonly signInUseCase = inject(SignInUseCase);
  private readonly signUpUseCase = inject(SignUpUseCase);
  private readonly signOutUseCase = inject(SignOutUseCase);
  private readonly resetUseCase = inject(RequestPasswordResetUseCase);
  private readonly resendUseCase = inject(ResendSignUpConfirmationUseCase);
  private readonly updateUseCase = inject(UpdatePasswordUseCase);
  private readonly callbackUseCase = inject(HandleAuthCallbackUseCase);
  private initialization?: Promise<void>;
  private subscription?: AuthSubscription;
  readonly status = computed(() => this.state().status);
  readonly user = computed(() => this.state().user);
  readonly isAuthenticated = computed(() => this.status() === 'authenticated');
  readonly isInitializing = computed(() => this.status() === 'initializing');
  readonly isBusy = computed(() => this.state().loadingAction !== null);
  readonly loadingAction = computed(() => this.state().loadingAction);
  readonly error = computed(() => this.state().error);

  initialize(): Promise<void> {
    if (this.initialization) return this.initialization;
    this.initialization = this.doInitialize().catch((error) => {
      this.setFailure(error);
      this.initialization = undefined;
    });
    return this.initialization;
  }
  private async doInitialize(): Promise<void> {
    this.subscription ??= this.subscribeUseCase.execute((event) => {
      if (event.type === 'signedOut') this.patch({ status: 'anonymous', user: null });
      else if (event.type === 'passwordRecovery')
        this.patch({ status: 'passwordRecovery', user: event.user });
      // INITIAL_SESSION comes from local storage and is not trusted until
      // getCurrentUser validates the JWT against Supabase Auth.
      else if (event.type !== 'initialSession')
        this.patch({ status: 'authenticated', user: event.user });
    });
    const user = await this.getCurrent.execute();
    this.patch({ status: user ? 'authenticated' : 'anonymous', user });
  }
  async signIn(email: string, password: string): Promise<boolean> {
    return this.run(
      'signIn',
      async () => {
        const user = await this.signInUseCase.execute(email, password);
        this.patch({ status: 'authenticated', user });
        return true;
      },
      false,
    );
  }
  signUp(email: string, password: string): Promise<SignUpResult | undefined> {
    return this.run('signUp', () => this.signUpUseCase.execute(email, password), undefined);
  }
  async signOut(): Promise<void> {
    await this.run(
      'signOut',
      async () => {
        await this.signOutUseCase.execute();
        this.patch({ status: 'anonymous', user: null });
      },
      undefined,
    );
  }
  async requestPasswordReset(email: string): Promise<boolean> {
    return this.run(
      'passwordReset',
      async () => {
        await this.resetUseCase.execute(email);
        return true;
      },
      false,
    );
  }
  async resendConfirmation(email: string): Promise<boolean> {
    return this.run(
      'resendConfirmation',
      async () => {
        await this.resendUseCase.execute(email);
        return true;
      },
      false,
    );
  }
  async updatePassword(password: string): Promise<boolean> {
    return this.run(
      'updatePassword',
      async () => {
        await this.updateUseCase.execute(password);
        await this.signOutUseCase.execute();
        this.patch({ status: 'anonymous', user: null });
        return true;
      },
      false,
    );
  }
  async handleCallback(url: string): Promise<boolean> {
    return this.run(
      'callback',
      async () => {
        const result = await this.callbackUseCase.execute(url);
        this.patch({
          status: result.type === 'passwordRecovery' ? 'passwordRecovery' : 'authenticated',
          user: result.user,
        });
        return true;
      },
      false,
    );
  }
  clearError(): void {
    this.patch({ error: null });
  }
  private async run<T>(
    action: Exclude<AuthAction, null>,
    work: () => Promise<T>,
    fallback: T,
  ): Promise<T> {
    if (this.state().loadingAction === action) return fallback;
    this.patch({ loadingAction: action, error: null });
    try {
      return await work();
    } catch (error) {
      this.setFailure(error);
      return fallback;
    } finally {
      this.patch({ loadingAction: null });
    }
  }
  private setFailure(error: unknown): void {
    let message = 'No pudimos completar la operación.';
    let resend = false;
    if (error instanceof InvalidCredentialsError)
      message = 'No pudimos iniciar sesión con esos datos.';
    else if (error instanceof EmailNotConfirmedError) {
      message = 'Debes confirmar tu correo antes de iniciar sesión.';
      resend = true;
    } else if (error instanceof AuthenticationRateLimitError)
      message = 'Has realizado varios intentos. Intenta nuevamente más tarde.';
    else if (error instanceof AuthenticationUnavailableError)
      message = 'No pudimos conectar con el servicio. Revisa tu conexión.';
    else if (error instanceof AuthenticationCallbackError)
      message = 'El enlace no es válido o ya expiró.';
    else if (error instanceof PasswordPolicyError)
      message = 'La contraseña debe tener entre 8 y 72 caracteres.';
    this.patch({ error: { message, canResendConfirmation: resend } });
  }
  private patch(partial: Partial<AuthViewState>): void {
    this.state.update((value) => ({ ...value, ...partial }));
  }
}
