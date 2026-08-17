create table public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(regexp_replace(btrim(display_name), '\s+', ' ', 'g')) between 2 and 80),
  biography text check (biography is null or char_length(biography) <= 240),
  birth_date date check (birth_date is null or birth_date <= current_date),
  height_cm numeric(5,2) check (height_cm is null or height_cm between 50 and 300),
  weight_kg numeric(6,2) check (weight_kg is null or weight_kg between 20 and 500),
  unit_system text not null default 'metric' check (unit_system in ('metric','imperial')),
  activity_level text not null check (activity_level in ('sedentary','light','moderate','active','veryActive')),
  primary_goal text not null check (primary_goal in ('maintainWeight','loseWeight','gainWeight','gainMuscle','improveHabits')),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme_preference text not null default 'system' check (theme_preference in ('system','light','dark')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create trigger user_profiles_updated_at before update on public.user_profiles for each row execute function public.set_updated_at();
create trigger user_preferences_updated_at before update on public.user_preferences for each row execute function public.set_updated_at();
alter table public.user_profiles enable row level security;
alter table public.user_preferences enable row level security;
revoke all on public.user_profiles, public.user_preferences from anon;
revoke all on public.user_profiles, public.user_preferences from authenticated;
grant select, insert, update on public.user_profiles, public.user_preferences to authenticated;
create policy user_profiles_owner_select on public.user_profiles for select to authenticated using (user_id = (select auth.uid()));
create policy user_profiles_owner_insert on public.user_profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy user_profiles_owner_update on public.user_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy user_preferences_owner_select on public.user_preferences for select to authenticated using (user_id = (select auth.uid()));
create policy user_preferences_owner_insert on public.user_preferences for insert to authenticated with check (user_id = (select auth.uid()));
create policy user_preferences_owner_update on public.user_preferences for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
