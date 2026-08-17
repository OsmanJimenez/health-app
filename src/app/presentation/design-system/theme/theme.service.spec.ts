import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme.service';

function buildMatchMediaMock(matches: boolean): MediaQueryList {
  const listeners: Array<(e: MediaQueryListEvent) => void> = [];
  const mock = {
    matches,
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: (_: string, cb: EventListenerOrEventListenerObject) => {
      listeners.push(cb as (e: MediaQueryListEvent) => void);
    },
    removeEventListener: () => undefined,
    dispatchEvent: (e: Event) => {
      listeners.forEach((cb) => cb(e as MediaQueryListEvent));
      return true;
    },
  };
  return mock as MediaQueryList;
}

describe('ThemeService', () => {
  let service: ThemeService;
  let html: HTMLElement;
  let matchMediaMock: MediaQueryList;

  function setup(systemDark = false): void {
    localStorage.removeItem('health-theme-preference');
    matchMediaMock = buildMatchMediaMock(systemDark);
    spyOn(window, 'matchMedia').and.returnValue(matchMediaMock);

    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
    html = TestBed.inject(DOCUMENT).documentElement;
  }

  afterEach(() => {
    localStorage.removeItem('health-theme-preference');
    TestBed.resetTestingModule();
  });

  it('should default to system preference', () => {
    setup(false);
    expect(service.preference()).toBe('system');
  });

  it('should resolve effective theme as light when system is light', () => {
    setup(false);
    expect(service.effectiveTheme()).toBe('light');
  });

  it('should resolve effective theme as dark when system is dark', () => {
    setup(true);
    expect(service.effectiveTheme()).toBe('dark');
  });

  it('should apply health-theme-light class for light theme', () => {
    setup(false);
    expect(html.classList.contains('health-theme-light')).toBeTrue();
    expect(html.classList.contains('health-theme-dark')).toBeFalse();
  });

  it('should apply health-theme-dark and ion-palette-dark for dark theme', () => {
    setup(true);
    expect(html.classList.contains('health-theme-dark')).toBeTrue();
    expect(html.classList.contains('ion-palette-dark')).toBeTrue();
  });

  it('should force light theme when preference is light', () => {
    setup(true);
    service.setPreference('light');
    expect(service.effectiveTheme()).toBe('light');
    expect(html.classList.contains('health-theme-light')).toBeTrue();
    expect(html.classList.contains('ion-palette-dark')).toBeFalse();
  });

  it('should force dark theme when preference is dark', () => {
    setup(false);
    service.setPreference('dark');
    expect(service.effectiveTheme()).toBe('dark');
    expect(html.classList.contains('health-theme-dark')).toBeTrue();
    expect(html.classList.contains('ion-palette-dark')).toBeTrue();
  });

  it('should not accumulate contradictory theme classes', () => {
    setup(false);
    service.setPreference('dark');
    service.setPreference('light');
    expect(html.classList.contains('health-theme-light')).toBeTrue();
    expect(html.classList.contains('health-theme-dark')).toBeFalse();
  });

  it('should react to system prefers-color-scheme change', () => {
    setup(false);
    expect(service.effectiveTheme()).toBe('light');

    const changeEvent = new Event('change');
    Object.defineProperty(changeEvent, 'matches', { value: true });
    matchMediaMock.dispatchEvent(changeEvent);

    expect(service.effectiveTheme()).toBe('dark');
  });

  it('should remove ion-palette-dark when switching back to light', () => {
    setup(true);
    service.setPreference('light');
    expect(html.classList.contains('ion-palette-dark')).toBeFalse();
  });

  it('should persist the selected preference', () => {
    setup(false);
    service.setPreference('dark');
    expect(localStorage.getItem('health-theme-preference')).toBe('dark');
  });
});
