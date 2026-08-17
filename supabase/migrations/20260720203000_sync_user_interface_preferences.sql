alter table public.user_preferences
  add column if not exists accent_palette text not null default 'green',
  add column if not exists dashboard_configuration jsonb not null default '[]'::jsonb;

alter table public.user_preferences
  drop constraint if exists user_preferences_accent_palette_check;

alter table public.user_preferences
  add constraint user_preferences_accent_palette_check
  check (
    accent_palette in (
      'green', 'teal', 'cyan', 'blue', 'indigo', 'violet',
      'magenta', 'rose', 'coral', 'orange', 'amber', 'lime'
    )
  );

comment on column public.user_preferences.accent_palette is
  'Material 3 accent palette selected by the user.';

comment on column public.user_preferences.dashboard_configuration is
  'Ordered dashboard widget preferences: id, visibility and supported size.';
