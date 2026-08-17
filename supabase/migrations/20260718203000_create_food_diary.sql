create table public.food_diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  consumed_on date not null,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  product_source_snapshot text not null check (product_source_snapshot in ('global','custom')),
  product_name_snapshot text not null check (length(btrim(product_name_snapshot)) between 1 and 120),
  brand_name_snapshot text,
  category_name_snapshot text not null,
  quantity_mode text not null check (quantity_mode in ('referenceAmount','servingCount')),
  quantity numeric(14,4) not null check (quantity > 0),
  quantity_unit_snapshot text not null check (quantity_unit_snapshot in ('milligram','gram','kilogram','milliliter','liter','unit','serving')),
  calculation_factor numeric(18,8) not null check (calculation_factor > 0),
  nutrition_reference_value_snapshot numeric(14,4) not null check (nutrition_reference_value_snapshot > 0),
  nutrition_reference_unit_snapshot text not null check (nutrition_reference_unit_snapshot in ('milligram','gram','kilogram','milliliter','liter','unit','serving')),
  selected_serving_id_snapshot uuid,
  serving_label_snapshot text,
  serving_equivalent_value_snapshot numeric(14,4),
  serving_equivalent_unit_snapshot text check (serving_equivalent_unit_snapshot in ('milligram','gram','kilogram','milliliter','liter','unit','serving')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint diary_serving_snapshot_consistency check (
    (quantity_mode = 'referenceAmount' and selected_serving_id_snapshot is null and serving_label_snapshot is null and serving_equivalent_value_snapshot is null and serving_equivalent_unit_snapshot is null)
    or
    (quantity_mode = 'servingCount' and serving_label_snapshot is not null and serving_equivalent_value_snapshot > 0 and serving_equivalent_unit_snapshot is not null)
  )
);

create table public.food_diary_entry_nutrients (
  entry_id uuid not null references public.food_diary_entries(id) on delete cascade,
  nutrient_code text not null references public.nutrients(code),
  unit_snapshot text not null check (unit_snapshot in ('kilocalorie','gram','milligram')),
  amount_per_reference_snapshot numeric(14,4) not null check (amount_per_reference_snapshot >= 0),
  total_amount numeric(18,4) not null check (total_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (entry_id, nutrient_code)
);

create index food_diary_entries_user_date_idx on public.food_diary_entries (user_id, consumed_on);
create index food_diary_entries_user_date_meal_idx on public.food_diary_entries (user_id, consumed_on, meal_type);
create index food_diary_entries_product_idx on public.food_diary_entries (product_id);

create trigger food_diary_entries_updated_at before update on public.food_diary_entries
for each row execute function public.set_updated_at();
create trigger food_diary_nutrients_updated_at before update on public.food_diary_entry_nutrients
for each row execute function public.set_updated_at();

alter table public.food_diary_entries enable row level security;
alter table public.food_diary_entry_nutrients enable row level security;

create policy diary_entries_select_own on public.food_diary_entries for select to authenticated
using (user_id = (select auth.uid()));
create policy diary_nutrients_select_own on public.food_diary_entry_nutrients for select to authenticated
using (exists (select 1 from public.food_diary_entries e where e.id = entry_id and e.user_id = (select auth.uid())));

revoke all on public.food_diary_entries, public.food_diary_entry_nutrients from public, anon;
revoke insert, update, delete on public.food_diary_entries, public.food_diary_entry_nutrients from authenticated;
grant select on public.food_diary_entries, public.food_diary_entry_nutrients to authenticated;

create function public.measurement_family(p_unit text) returns text
language sql immutable security invoker set search_path = '' as $$
  select case
    when p_unit in ('milligram','gram','kilogram') then 'mass'
    when p_unit in ('milliliter','liter') then 'volume'
    when p_unit = 'unit' then 'unit'
    when p_unit = 'serving' then 'serving'
    else null
  end
$$;

create function public.convert_measurement(p_value numeric, p_from text, p_to text) returns numeric
language plpgsql immutable security invoker set search_path = '' as $$
declare v_base numeric;
begin
  if p_value <= 0 or public.measurement_family(p_from) is null
    or public.measurement_family(p_from) <> public.measurement_family(p_to) then
    raise exception 'incompatible_measurement_unit' using errcode = '22023';
  end if;
  v_base := p_value * case p_from when 'milligram' then 0.001 when 'kilogram' then 1000 when 'liter' then 1000 else 1 end;
  return v_base / case p_to when 'milligram' then 0.001 when 'kilogram' then 1000 when 'liter' then 1000 else 1 end;
end $$;

create function public.create_food_diary_entry(
  p_product_id uuid, p_product_source text, p_consumed_on date, p_meal_type text,
  p_quantity_mode text, p_quantity numeric, p_selected_serving_id uuid default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid()); v_entry uuid; v_product record; v_profile record;
  v_serving_id uuid; v_serving_label text; v_serving_value numeric; v_serving_unit text;
  v_factor numeric; v_quantity_unit text;
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if p_consumed_on > current_date then raise exception 'future_diary_date' using errcode = '22023'; end if;
  if p_meal_type not in ('breakfast','lunch','dinner','snack') then raise exception 'invalid_meal_type' using errcode = '22023'; end if;
  if p_quantity is null or p_quantity <= 0 or p_quantity > 100000 then raise exception 'invalid_consumption_quantity' using errcode = '22023'; end if;
  if p_quantity_mode not in ('referenceAmount','servingCount') then raise exception 'invalid_quantity_mode' using errcode = '22023'; end if;

  select p.id, p.source, p.name, case when p.source = 'global' then b.name else coalesce(b.name, p.custom_brand_name) end brand_name,
    c.name category_name into v_product
  from public.products p join public.categories c on c.id = p.category_id
  left join public.brands b on b.id = p.brand_id
  where p.id = p_product_id and p.source = p_product_source and p.is_active
    and (p.source = 'global' or (p.source = 'custom' and p.owner_user_id = v_user));
  if not found then raise exception 'product_unavailable_for_diary' using errcode = 'P0002'; end if;

  select reference_value, reference_unit into v_profile from public.product_nutrition_profiles where product_id = p_product_id;
  if not found or not exists (select 1 from public.product_nutrients where product_id = p_product_id and nutrient_code = 'energyKcal') then
    raise exception 'nutrition_snapshot_error' using errcode = '23514';
  end if;

  if p_quantity_mode = 'referenceAmount' then
    if p_selected_serving_id is not null then raise exception 'invalid_serving_selection' using errcode = '22023'; end if;
    v_factor := p_quantity / v_profile.reference_value; v_quantity_unit := v_profile.reference_unit;
  else
    select id, label, equivalent_value, equivalent_unit
      into v_serving_id, v_serving_label, v_serving_value, v_serving_unit from public.product_servings
      where id = p_selected_serving_id and product_id = p_product_id;
    if not found then raise exception 'invalid_serving_selection' using errcode = '22023'; end if;
    v_factor := public.convert_measurement(p_quantity * v_serving_value, v_serving_unit, v_profile.reference_unit) / v_profile.reference_value;
    v_quantity_unit := 'serving';
  end if;

  insert into public.food_diary_entries(user_id, product_id, consumed_on, meal_type, product_source_snapshot,
    product_name_snapshot, brand_name_snapshot, category_name_snapshot, quantity_mode, quantity,
    quantity_unit_snapshot, calculation_factor, nutrition_reference_value_snapshot, nutrition_reference_unit_snapshot,
    selected_serving_id_snapshot, serving_label_snapshot, serving_equivalent_value_snapshot, serving_equivalent_unit_snapshot)
  values (v_user, v_product.id, p_consumed_on, p_meal_type, v_product.source, v_product.name,
    v_product.brand_name, v_product.category_name, p_quantity_mode, p_quantity, v_quantity_unit, v_factor,
    v_profile.reference_value, v_profile.reference_unit, v_serving_id, v_serving_label,
    v_serving_value, v_serving_unit) returning id into v_entry;

  insert into public.food_diary_entry_nutrients(entry_id, nutrient_code, unit_snapshot, amount_per_reference_snapshot, total_amount)
  select v_entry, pn.nutrient_code, n.unit, pn.amount, round(pn.amount * v_factor, 4)
  from public.product_nutrients pn join public.nutrients n on n.code = pn.nutrient_code where pn.product_id = p_product_id;
  return v_entry;
end $$;

create function public.update_food_diary_entry(p_entry_id uuid, p_consumed_on date, p_meal_type text, p_quantity numeric)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_entry record; v_factor numeric;
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if p_consumed_on > current_date then raise exception 'future_diary_date' using errcode = '22023'; end if;
  if p_meal_type not in ('breakfast','lunch','dinner','snack') then raise exception 'invalid_meal_type' using errcode = '22023'; end if;
  if p_quantity is null or p_quantity <= 0 or p_quantity > 100000 then raise exception 'invalid_consumption_quantity' using errcode = '22023'; end if;
  select * into v_entry from public.food_diary_entries where id = p_entry_id and user_id = v_user for update;
  if not found then raise exception 'food_diary_entry_not_found' using errcode = 'P0002'; end if;
  v_factor := case when v_entry.quantity_mode = 'referenceAmount' then p_quantity / v_entry.nutrition_reference_value_snapshot
    else public.convert_measurement(p_quantity * v_entry.serving_equivalent_value_snapshot,
      v_entry.serving_equivalent_unit_snapshot, v_entry.nutrition_reference_unit_snapshot) / v_entry.nutrition_reference_value_snapshot end;
  update public.food_diary_entries set consumed_on = p_consumed_on, meal_type = p_meal_type,
    quantity = p_quantity, calculation_factor = v_factor where id = p_entry_id;
  update public.food_diary_entry_nutrients set total_amount = round(amount_per_reference_snapshot * v_factor, 4)
    where entry_id = p_entry_id;
  return p_entry_id;
end $$;

create function public.delete_food_diary_entry(p_entry_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  delete from public.food_diary_entries where id = p_entry_id and user_id = v_user;
  if not found then raise exception 'food_diary_entry_not_found' using errcode = 'P0002'; end if;
end $$;

revoke all on function public.measurement_family(text), public.convert_measurement(numeric,text,text),
  public.create_food_diary_entry(uuid,text,date,text,text,numeric,uuid),
  public.update_food_diary_entry(uuid,date,text,numeric), public.delete_food_diary_entry(uuid) from public, anon;
grant execute on function public.create_food_diary_entry(uuid,text,date,text,text,numeric,uuid),
  public.update_food_diary_entry(uuid,date,text,numeric), public.delete_food_diary_entry(uuid) to authenticated;

comment on function public.create_food_diary_entry(uuid,text,date,text,text,numeric,uuid) is
  'Creates immutable nutrition snapshots; SECURITY DEFINER permits controlled writes without table mutation grants.';
