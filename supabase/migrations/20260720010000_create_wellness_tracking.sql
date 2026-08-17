create table public.wellness_daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_on date not null,
  water_ml integer not null default 0 check (water_ml between 0 and 10000),
  water_target_ml integer not null default 2000 check (water_target_ml between 500 and 10000),
  mood smallint check (mood between 1 and 5),
  weight_kg numeric(6,2) check (weight_kg between 20 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, logged_on)
);

create table public.wellness_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  reminder_time time not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index wellness_daily_logs_user_date_idx on public.wellness_daily_logs(user_id, logged_on desc);
create index wellness_reminders_user_time_idx on public.wellness_reminders(user_id, reminder_time);
create trigger wellness_daily_logs_updated_at before update on public.wellness_daily_logs for each row execute function public.set_updated_at();
create trigger wellness_reminders_updated_at before update on public.wellness_reminders for each row execute function public.set_updated_at();

alter table public.wellness_daily_logs enable row level security;
alter table public.wellness_reminders enable row level security;
create policy wellness_daily_logs_owner_all on public.wellness_daily_logs for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy wellness_reminders_owner_all on public.wellness_reminders for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.wellness_daily_logs, public.wellness_reminders from public, anon;
grant select, insert, update, delete on public.wellness_daily_logs, public.wellness_reminders to authenticated;
