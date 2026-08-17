import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStore } from '../state/auth.store';

const safeReturnUrl = (url: string): string =>
  url.startsWith('/') && !url.startsWith('//') && !/^(javascript|data):/i.test(url) ? url : '/app';
export const authGuard: CanActivateFn = async (_route, state) => {
  const store = inject(AuthStore);
  const router = inject(Router);
  await store.initialize();
  return store.isAuthenticated()
    ? true
    : router.createUrlTree(['/auth/login'], {
        queryParams: { returnUrl: safeReturnUrl(state.url) },
      });
};
export const guestGuard: CanActivateFn = async () => {
  const store = inject(AuthStore);
  const router = inject(Router);
  await store.initialize();
  return store.isAuthenticated() ? router.createUrlTree(['/app']) : true;
};
export const passwordRecoveryGuard: CanActivateFn = async () => {
  const store = inject(AuthStore);
  const router = inject(Router);
  await store.initialize();
  return store.status() === 'passwordRecovery' ? true : router.createUrlTree(['/auth/login']);
};
export function validatedReturnUrl(value: string | null): string {
  return value &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !/^(javascript|data):/i.test(value)
    ? value
    : '/app';
}
