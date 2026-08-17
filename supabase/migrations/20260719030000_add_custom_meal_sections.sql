create table public.meal_sections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 40),
  sort_order integer not null check (sort_order between 0 and 1000),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);
create index meal_sections_user_order_idx on public.meal_sections(user_id, sort_order) where is_active;
create trigger meal_sections_updated_at before update on public.meal_sections
for each row execute function public.set_updated_at();
alter table public.meal_sections enable row level security;
create policy meal_sections_select_own on public.meal_sections for select to authenticated
using (user_id = (select auth.uid()));
revoke all on public.meal_sections from public, anon;
revoke insert, update, delete on public.meal_sections from authenticated;
grant select on public.meal_sections to authenticated;

alter table public.food_diary_entries drop constraint food_diary_entries_meal_type_check;
alter table public.food_diary_entries add constraint food_diary_entries_meal_type_format_check
check (meal_type in ('breakfast','lunch','dinner','snack') or meal_type ~ '^custom:[0-9a-f-]{36}$');

create function public.meal_section_is_available(p_meal_type text, p_user uuid)
returns boolean language sql security invoker set search_path = '' stable as $$
  select p_meal_type in ('breakfast','lunch','dinner','snack') or exists (
    select 1 from public.meal_sections s
    where ('custom:' || s.id::text) = p_meal_type and s.user_id = p_user and s.is_active
  )
$$;

do $$
declare v_definition text;
begin
  v_definition := pg_get_functiondef('public.create_food_diary_entry(uuid,text,date,text,text,numeric,uuid)'::regprocedure);
  v_definition := replace(v_definition,
    'if p_meal_type not in (''breakfast'',''lunch'',''dinner'',''snack'') then raise exception ''invalid_meal_type'' using errcode = ''22023''; end if;',
    'if not public.meal_section_is_available(p_meal_type, v_user) then raise exception ''invalid_meal_type'' using errcode = ''22023''; end if;');
  execute v_definition;
  v_definition := pg_get_functiondef('public.update_food_diary_entry(uuid,date,text,numeric)'::regprocedure);
  v_definition := replace(v_definition,
    'if p_meal_type not in (''breakfast'',''lunch'',''dinner'',''snack'') then raise exception ''invalid_meal_type'' using errcode = ''22023''; end if;',
    'if not public.meal_section_is_available(p_meal_type, v_user) then raise exception ''invalid_meal_type'' using errcode = ''22023''; end if;');
  execute v_definition;
end $$;

create function public.save_meal_section(p_id uuid, p_name text, p_sort_order integer, p_active boolean default true)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_id uuid := coalesce(p_id, gen_random_uuid());
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if char_length(btrim(p_name)) not between 2 and 40 or p_sort_order not between 0 and 1000 then
    raise exception 'invalid_meal_section' using errcode = '22023';
  end if;
  insert into public.meal_sections(id,user_id,name,sort_order,is_active)
  values(v_id,v_user,btrim(p_name),p_sort_order,p_active)
  on conflict(id) do update set name=excluded.name,sort_order=excluded.sort_order,is_active=excluded.is_active
  where public.meal_sections.user_id=v_user;
  if not found then raise exception 'meal_section_not_found' using errcode = 'P0002'; end if;
  return v_id;
end $$;

revoke all on function public.meal_section_is_available(text,uuid), public.save_meal_section(uuid,text,integer,boolean) from public, anon;
grant execute on function public.save_meal_section(uuid,text,integer,boolean) to authenticated;
revoke all on function public.meal_section_is_available(text,uuid) from authenticated;
