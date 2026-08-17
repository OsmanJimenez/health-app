alter table public.products add column custom_brand_name text;
alter table public.products add constraint products_custom_brand_name_check check (
  custom_brand_name is null or
  (source = 'custom' and char_length(btrim(custom_brand_name)) between 1 and 100)
);
alter table public.products add constraint products_name_length_check
  check (char_length(btrim(name)) between 2 and 120);
alter table public.products add constraint products_description_length_check
  check (description is null or char_length(description) <= 500);
alter table public.products add constraint products_barcode_format_check
  check (barcode is null or barcode ~ '^[0-9]{8,14}$');

drop index if exists public.products_custom_barcode_uidx;
create unique index products_custom_active_barcode_uidx
  on public.products (owner_user_id, barcode)
  where source = 'custom' and is_active and barcode is not null;
create index products_custom_owner_active_name_idx
  on public.products (owner_user_id, normalized_name, id)
  where source = 'custom' and is_active;

revoke insert, update, delete on public.products, public.product_nutrition_profiles,
  public.product_nutrients, public.product_servings, public.product_images from authenticated;
drop policy if exists products_owner_delete on public.products;
drop policy if exists profiles_owner_delete on public.product_nutrition_profiles;
drop policy if exists nutrients_owner_delete_children on public.product_nutrients;
drop policy if exists servings_owner_delete on public.product_servings;
drop policy if exists images_owner_delete on public.product_images;

drop function if exists public.create_custom_product(text,text,uuid,text,text,numeric,text,text,jsonb,jsonb,jsonb);
create function public.create_custom_product(
  p_name text, p_description text, p_category_id uuid, p_custom_brand_name text,
  p_barcode text, p_reference_value numeric, p_reference_unit text,
  p_nutrients jsonb, p_servings jsonb
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_id uuid; v_item jsonb;
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if not exists (select 1 from public.categories where id = p_category_id and is_active)
    then raise exception 'invalid_category' using errcode = '23514'; end if;
  if p_nutrients is null or jsonb_typeof(p_nutrients) <> 'array' or not exists
    (select 1 from jsonb_array_elements(p_nutrients) n where n->>'code' = 'energyKcal')
    then raise exception 'energy_required' using errcode = '23514'; end if;
  if jsonb_array_length(coalesce(p_servings, '[]'::jsonb)) > 10
    then raise exception 'too_many_servings' using errcode = '23514'; end if;
  if nullif(btrim(p_barcode), '') is not null and exists (select 1 from public.products
    where owner_user_id = v_user and source = 'custom' and is_active and barcode = btrim(p_barcode))
    then raise exception 'duplicate_barcode' using errcode = '23505'; end if;
  insert into public.products
    (source, owner_user_id, name, description, category_id, custom_brand_name, barcode,
     verification_status, is_active)
  values ('custom', v_user, regexp_replace(btrim(p_name), '\s+', ' ', 'g'), nullif(btrim(p_description), ''),
    p_category_id, nullif(btrim(p_custom_brand_name), ''), nullif(btrim(p_barcode), ''),
    'unverified', true) returning id into v_id;
  insert into public.product_nutrition_profiles(product_id, reference_value, reference_unit)
    values (v_id, p_reference_value, p_reference_unit);
  for v_item in select value from jsonb_array_elements(p_nutrients) loop
    insert into public.product_nutrients(product_id, nutrient_code, amount)
      values (v_id, v_item->>'code', (v_item->>'amount')::numeric);
  end loop;
  for v_item in select value from jsonb_array_elements(coalesce(p_servings, '[]'::jsonb)) loop
    insert into public.product_servings(product_id, label, equivalent_value, equivalent_unit, is_default)
      values (v_id, regexp_replace(btrim(v_item->>'label'), '\s+', ' ', 'g'), (v_item->>'value')::numeric,
        v_item->>'unit', coalesce((v_item->>'isDefault')::boolean, false));
  end loop;
  if (select count(*) from public.product_servings where product_id = v_id and is_default) > 1
    then raise exception 'multiple_default_servings' using errcode = '23514'; end if;
  if (select count(*) from public.product_servings where product_id = v_id) <>
     (select count(distinct public.normalize_name(label)) from public.product_servings where product_id = v_id)
    then raise exception 'duplicate_serving_label' using errcode = '23514'; end if;
  return v_id;
end $$;

create function public.update_custom_product(
  p_product_id uuid, p_name text, p_description text, p_category_id uuid,
  p_custom_brand_name text, p_barcode text, p_reference_value numeric,
  p_reference_unit text, p_nutrients jsonb, p_servings jsonb
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_item jsonb;
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if not exists (select 1 from public.products where id = p_product_id and source = 'custom'
    and owner_user_id = v_user and is_active) then raise exception 'product_not_found' using errcode = 'P0002'; end if;
  if not exists (select 1 from public.categories where id = p_category_id and is_active)
    then raise exception 'invalid_category' using errcode = '23514'; end if;
  if p_nutrients is null or jsonb_typeof(p_nutrients) <> 'array' or not exists
    (select 1 from jsonb_array_elements(p_nutrients) n where n->>'code' = 'energyKcal')
    then raise exception 'energy_required' using errcode = '23514'; end if;
  if jsonb_array_length(coalesce(p_servings, '[]'::jsonb)) > 10
    then raise exception 'too_many_servings' using errcode = '23514'; end if;
  if nullif(btrim(p_barcode), '') is not null and exists (select 1 from public.products
    where owner_user_id = v_user and source = 'custom' and is_active and id <> p_product_id
      and barcode = btrim(p_barcode)) then raise exception 'duplicate_barcode' using errcode = '23505'; end if;
  update public.products set name = regexp_replace(btrim(p_name), '\s+', ' ', 'g'),
    description = nullif(btrim(p_description), ''), category_id = p_category_id,
    brand_id = null, custom_brand_name = nullif(btrim(p_custom_brand_name), ''),
    barcode = nullif(btrim(p_barcode), ''), updated_at = now()
  where id = p_product_id and owner_user_id = v_user and source = 'custom' and is_active;
  update public.product_nutrition_profiles set reference_value = p_reference_value,
    reference_unit = p_reference_unit, source_updated_at = null, updated_at = now()
    where product_id = p_product_id;
  delete from public.product_nutrients where product_id = p_product_id;
  for v_item in select value from jsonb_array_elements(p_nutrients) loop
    insert into public.product_nutrients(product_id, nutrient_code, amount)
      values (p_product_id, v_item->>'code', (v_item->>'amount')::numeric);
  end loop;
  delete from public.product_servings where product_id = p_product_id;
  for v_item in select value from jsonb_array_elements(coalesce(p_servings, '[]'::jsonb)) loop
    insert into public.product_servings(product_id, label, equivalent_value, equivalent_unit, is_default)
      values (p_product_id, regexp_replace(btrim(v_item->>'label'), '\s+', ' ', 'g'), (v_item->>'value')::numeric,
        v_item->>'unit', coalesce((v_item->>'isDefault')::boolean, false));
  end loop;
  if (select count(*) from public.product_servings where product_id = p_product_id and is_default) > 1
    then raise exception 'multiple_default_servings' using errcode = '23514'; end if;
  if (select count(*) from public.product_servings where product_id = p_product_id) <>
     (select count(distinct public.normalize_name(label)) from public.product_servings where product_id = p_product_id)
    then raise exception 'duplicate_serving_label' using errcode = '23514'; end if;
  return p_product_id;
end $$;

create function public.deactivate_custom_product(p_product_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if not exists (select 1 from public.products where id = p_product_id and source = 'custom'
    and owner_user_id = v_user) then raise exception 'product_not_found' using errcode = 'P0002'; end if;
  update public.products set is_active = false, updated_at = now()
    where id = p_product_id and owner_user_id = v_user and source = 'custom' and is_active;
  return true;
end $$;

create function public.set_custom_product_image(p_product_id uuid, p_storage_path text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_old text;
begin
  if not exists (select 1 from public.products where id = p_product_id and source = 'custom'
    and owner_user_id = v_user and is_active) then raise exception 'product_not_found' using errcode = 'P0002'; end if;
  if p_storage_path !~ ('^users/' || v_user::text || '/' || p_product_id::text || '/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$')
    then raise exception 'invalid_image_path' using errcode = '23514'; end if;
  select storage_path into v_old from public.product_images where product_id = p_product_id and is_primary;
  delete from public.product_images where product_id = p_product_id;
  insert into public.product_images(product_id, storage_path, is_primary) values (p_product_id, p_storage_path, true);
  return v_old;
end $$;

create function public.remove_custom_product_image(p_product_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_old text;
begin
  if not exists (select 1 from public.products where id = p_product_id and source = 'custom'
    and owner_user_id = v_user and is_active) then raise exception 'product_not_found' using errcode = 'P0002'; end if;
  select storage_path into v_old from public.product_images where product_id = p_product_id and is_primary;
  delete from public.product_images where product_id = p_product_id;
  return v_old;
end $$;

revoke all on function public.create_custom_product(text,text,uuid,text,text,numeric,text,jsonb,jsonb) from public, anon;
revoke all on function public.update_custom_product(uuid,text,text,uuid,text,text,numeric,text,jsonb,jsonb) from public, anon;
revoke all on function public.deactivate_custom_product(uuid) from public, anon;
revoke all on function public.set_custom_product_image(uuid,text) from public, anon;
revoke all on function public.remove_custom_product_image(uuid) from public, anon;
grant execute on function public.create_custom_product(text,text,uuid,text,text,numeric,text,jsonb,jsonb) to authenticated;
grant execute on function public.update_custom_product(uuid,text,text,uuid,text,text,numeric,text,jsonb,jsonb) to authenticated;
grant execute on function public.deactivate_custom_product(uuid) to authenticated;
grant execute on function public.set_custom_product_image(uuid,text) to authenticated;
grant execute on function public.remove_custom_product_image(uuid) to authenticated;
