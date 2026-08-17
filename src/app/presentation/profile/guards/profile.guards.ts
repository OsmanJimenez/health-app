import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStore } from '../../auth/state/auth.store';
import { ProfileStore } from '../state/profile.store';
async function resolve() {
  const auth = inject(AuthStore),
    profile = inject(ProfileStore),
    router = inject(Router);
  await auth.initialize();
  const user = auth.user();
  if (!user) return { profile, router, anonymous: true };
  await profile.load(user.id);
  return { profile, router, anonymous: false };
}
export const onboardingRequiredGuard: CanActivateFn = async () => {
  const { profile, router, anonymous } = await resolve();
  return anonymous
    ? router.createUrlTree(['/auth/login'])
    : profile.isOnboardingComplete()
      ? router.createUrlTree(['/app'])
      : true;
};
export const onboardingCompletedGuard: CanActivateFn = async () => {
  const { profile, router, anonymous } = await resolve();
  return anonymous
    ? router.createUrlTree(['/auth/login'])
    : profile.isOnboardingComplete()
      ? true
      : router.createUrlTree(['/onboarding']);
};
