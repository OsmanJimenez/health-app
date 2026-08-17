import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { App } from '@capacitor/app';
import { PluginListenerHandle } from '@capacitor/core';

import { AuthStore } from '../state/auth.store';

@Injectable()
export class AuthDeepLinkService {
  private readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  private listener?: PluginListenerHandle;
  private lastUrl?: string;
  private initialized = false;
  async initialize(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    // App initializers run concurrently. Finish session initialization first so
    // it cannot overwrite passwordRecovery after the deep link is processed.
    await this.store.initialize();
    const launch = await App.getLaunchUrl();
    if (launch?.url) await this.process(launch.url);
    this.listener = await App.addListener('appUrlOpen', (event) => {
      void this.process(event.url);
    });
  }
  async destroy(): Promise<void> {
    await this.listener?.remove();
    this.listener = undefined;
    this.initialized = false;
  }
  private async process(url: string): Promise<void> {
    if (url === this.lastUrl) return;
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return;
    }
    if (
      parsed.protocol !== 'com.atomix.healthapp:' ||
      parsed.hostname !== 'auth' ||
      parsed.pathname !== '/callback'
    )
      return;
    this.lastUrl = url;
    const success = await this.store.handleCallback(url);
    if (success)
      await this.router.navigateByUrl(
        this.store.status() === 'passwordRecovery' ? '/auth/reset-password' : '/app',
      );
    else await this.router.navigateByUrl('/auth/callback');
  }
}
