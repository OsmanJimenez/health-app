export type ThemePreference = 'system' | 'light' | 'dark';
export type EffectiveTheme = 'light' | 'dark';
export const accentPalettes = [
  'green',
  'teal',
  'cyan',
  'blue',
  'indigo',
  'violet',
  'magenta',
  'rose',
  'coral',
  'orange',
  'amber',
  'lime',
] as const;

export type AccentPalette = (typeof accentPalettes)[number];

export function isAccentPalette(value: unknown): value is AccentPalette {
  return typeof value === 'string' && accentPalettes.includes(value as AccentPalette);
}
