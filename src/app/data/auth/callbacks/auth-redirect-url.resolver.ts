import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

@Injectable()
export class AuthRedirectUrlResolver {
  callback(flow?: 'recovery'): string {
    const base = Capacitor.isNativePlatform()
      ? 'com.atomix.healthapp://auth/callback'
      : 'http://localhost:8100/auth/callback';
    return flow ? `${base}?flow=${flow}` : base;
  }
}
