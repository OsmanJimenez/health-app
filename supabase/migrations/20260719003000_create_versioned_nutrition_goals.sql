create table public.nutrition_goal_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  effective_from date not null,
  effective_to date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (effective_to is null or effective_to >= effective_from)
);

create table public.nutrition_goal_values (
  goal_set_id uuid not null references public.nutrition_goal_sets(id) on delete cascade,
  nutrient_code text not null,
  target_amount numeric(14,4) not null check (target_amount > 0),
  unit text not null,
  comparison_type text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (goal_set_id, nutrient_code),
  check (
    (nutrient_code = 'energyKcal' and unit = 'kilocalorie' and comparison_type = 'target') or
    (nutrient_code in ('protein','carbohydrates','fat') and unit = 'gram' and comparison_type = 'target') or
    (nutrient_code = 'fiber' and unit = 'gram' and comparison_type = 'minimum') or
    (nutrient_code = 'sugar' and unit = 'gram' and comparison_type = 'maximum') or
    (nutrient_code = 'sodium' and unit = 'milligram' and comparison_type = 'maximum')
  )
);

create unique index nutrition_goal_sets_one_open_idx on public.nutrition_goal_sets (user_id)
where effective_to is null;
create index nutrition_goal_sets_user_period_idx on public.nutrition_goal_sets (user_id, effective_from, effective_to);

create function public.prevent_nutrition_goal_overlap() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if exists (
    select 1 from public.nutrition_goal_sets existing
    where existing.user_id = new.user_id and existing.id <> new.id
      and daterange(existing.effective_from, coalesce(existing.effective_to, 'infinity'::date), '[]')
        && daterange(new.effective_from, coalesce(new.effective_to, 'infinity'::date), '[]')
  ) then raise exception 'overlapping_nutrition_goal_period' using errcode = '23P01'; end if;
  return new;
end $$;

create trigger nutrition_goal_sets_no_overlap before insert or update on public.nutrition_goal_sets
for each row execute function public.prevent_nutrition_goal_overlap();
create trigger nutrition_goal_sets_updated_at before update on public.nutrition_goal_sets
for each row execute function public.set_updated_at();
create trigger nutrition_goal_values_updated_at before update on public.nutrition_goal_values
for each row execute function public.set_updated_at();

alter table public.nutrition_goal_sets enable row level security;
alter table public.nutrition_goal_values enable row level security;
create policy nutrition_goal_sets_select_own on public.nutrition_goal_sets for select to authenticated
using (user_id = (select auth.uid()));
create policy nutrition_goal_values_select_own on public.nutrition_goal_values for select to authenticated
using (exists (select 1 from public.nutrition_goal_sets s where s.id = goal_set_id and s.user_id = (select auth.uid())));
revoke all on public.nutrition_goal_sets, public.nutrition_goal_values from public, anon;
revoke insert, update, delete on public.nutrition_goal_sets, public.nutrition_goal_values from authenticated;
grant select on public.nutrition_goal_sets, public.nutrition_goal_values to authenticated;

create function public.set_nutrition_goals(
  p_effective_from date, p_energy_kcal numeric, p_protein numeric default null,
  p_carbohydrates numeric default null, p_fat numeric default null, p_fiber numeric default null,
  p_sugar numeric default null, p_sodium numeric default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_goal_set uuid; v_open record;
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if p_effective_from <> (now() at time zone 'America/Bogota')::date then
    raise exception 'invalid_goal_effective_date' using errcode = '22023';
  end if;
  if p_energy_kcal < 100 or p_energy_kcal > 10000
    or (p_protein is not null and (p_protein < 0.1 or p_protein > 2000))
    or (p_carbohydrates is not null and (p_carbohydrates < 0.1 or p_carbohydrates > 2000))
    or (p_fat is not null and (p_fat < 0.1 or p_fat > 2000))
    or (p_fiber is not null and (p_fiber < 0.1 or p_fiber > 1000))
    or (p_sugar is not null and (p_sugar < 0.1 or p_sugar > 1000))
    or (p_sodium is not null and (p_sodium < 1 or p_sodium > 100000)) then
    raise exception 'invalid_nutrition_goal_value' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));
  select * into v_open from public.nutrition_goal_sets where user_id = v_user and effective_to is null for update;
  if found and v_open.effective_from = p_effective_from then
    v_goal_set := v_open.id;
    delete from public.nutrition_goal_values where goal_set_id = v_goal_set;
  else
    if found then update public.nutrition_goal_sets set effective_to = p_effective_from - 1 where id = v_open.id; end if;
    insert into public.nutrition_goal_sets(user_id, effective_from) values (v_user, p_effective_from) returning id into v_goal_set;
  end if;

  insert into public.nutrition_goal_values(goal_set_id,nutrient_code,target_amount,unit,comparison_type)
  values (v_goal_set,'energyKcal',p_energy_kcal,'kilocalorie','target');
  insert into public.nutrition_goal_values(goal_set_id,nutrient_code,target_amount,unit,comparison_type)
  select v_goal_set, code, amount, unit, comparison from (values
    ('protein',p_protein,'gram','target'), ('carbohydrates',p_carbohydrates,'gram','target'),
    ('fat',p_fat,'gram','target'), ('fiber',p_fiber,'gram','minimum'),
    ('sugar',p_sugar,'gram','maximum'), ('sodium',p_sodium,'milligram','maximum')
  ) values_to_insert(code,amount,unit,comparison) where amount is not null;
  return v_goal_set;
end $$;

revoke all on function public.prevent_nutrition_goal_overlap(),
  public.set_nutrition_goals(date,numeric,numeric,numeric,numeric,numeric,numeric,numeric) from public, anon;
grant execute on function public.set_nutrition_goals(date,numeric,numeric,numeric,numeric,numeric,numeric,numeric) to authenticated;
comment on function public.set_nutrition_goals(date,numeric,numeric,numeric,numeric,numeric,numeric,numeric) is
  'Versions manually configured goals; SECURITY DEFINER permits serialized controlled writes without table mutation grants.';
