import { DOCUMENT } from '@angular/common';
import { Injectable, OnDestroy, Signal, computed, inject, signal } from '@angular/core';

import {
  accentPalettes,
  isAccentPalette,
  type AccentPalette,
  type EffectiveTheme,
  type ThemePreference,
} from './theme.models';

@Injectable({ providedIn: 'root' })
export class ThemeService implements OnDestroy {
  private static readonly storageKey = 'health-theme-preference';
  private static readonly paletteStorageKey = 'health-accent-palette';
  private readonly document = inject(DOCUMENT);

  private readonly _preference = signal<ThemePreference>(this.readStoredPreference());
  private readonly _systemDark = signal<boolean>(this.readSystemDark());
  private readonly _palette = signal<AccentPalette>(this.readStoredPalette());

  readonly preference: Signal<ThemePreference> = this._preference.asReadonly();
  readonly palette: Signal<AccentPalette> = this._palette.asReadonly();

  readonly effectiveTheme: Signal<EffectiveTheme> = computed(() => {
    const pref = this._preference();
    if (pref === 'light') return 'light';
    if (pref === 'dark') return 'dark';
    return this._systemDark() ? 'dark' : 'light';
  });

  private readonly mediaQuery: MediaQueryList | null = this.buildMediaQuery();
  private readonly mediaListener = (e: MediaQueryListEvent): void => {
    this._systemDark.set(e.matches);
    this.applyClasses();
  };

  constructor() {
    this.mediaQuery?.addEventListener('change', this.mediaListener);
    this.applyClasses();
  }

  setPreference(preference: ThemePreference): void {
    this._preference.set(preference);
    this.storePreference(preference);
    this.applyClasses();
  }

  setPalette(palette: AccentPalette): void {
    this._palette.set(palette);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ThemeService.paletteStorageKey, palette);
    }
    this.applyClasses();
  }

  ngOnDestroy(): void {
    this.mediaQuery?.removeEventListener('change', this.mediaListener);
  }

  private applyClasses(): void {
    const html = this.document.documentElement;
    const isDark = this.effectiveTheme() === 'dark';

    html.classList.remove(
      'health-theme-light',
      'health-theme-dark',
      ...accentPalettes.map((palette) => `health-palette-${palette}`),
    );
    html.classList.add(isDark ? 'health-theme-dark' : 'health-theme-light');
    html.classList.add(`health-palette-${this.palette()}`);
    html.style.colorScheme = isDark ? 'dark' : 'light';

    if (isDark) {
      html.classList.add('ion-palette-dark');
    } else {
      html.classList.remove('ion-palette-dark');
    }
  }

  private readSystemDark(): boolean {
    return (
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
    );
  }

  private buildMediaQuery(): MediaQueryList | null {
    if (typeof window === 'undefined' || !window.matchMedia) return null;
    return window.matchMedia('(prefers-color-scheme: dark)');
  }

  private readStoredPreference(): ThemePreference {
    if (typeof localStorage === 'undefined') return 'system';
    const value = localStorage.getItem(ThemeService.storageKey);
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
  }

  private storePreference(preference: ThemePreference): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(ThemeService.storageKey, preference);
  }

  private readStoredPalette(): AccentPalette {
    if (typeof localStorage === 'undefined') return 'green';
    const value = localStorage.getItem(ThemeService.paletteStorageKey);
    return isAccentPalette(value) ? value : 'green';
  }
}
