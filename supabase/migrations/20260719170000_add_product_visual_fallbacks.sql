alter table public.products
  add column icon_key text,
  add column color_hex text;

alter table public.products add constraint products_icon_key_check
  check (icon_key is null or icon_key ~ '^[a-z][a-z0-9-]{1,39}$');
alter table public.products add constraint products_color_hex_check
  check (color_hex is null or color_hex ~ '^#[0-9A-F]{6}$');

comment on column public.products.icon_key is 'Lucide food icon key used when no product image is available.';
comment on column public.products.color_hex is 'Opaque uppercase hexadecimal background color for the product visual fallback.';

drop function public.search_available_products(text,uuid,text,integer,integer);
create function public.search_available_products(
  search_query text default null, category_id uuid default null, source_filter text default 'all',
  result_limit integer default 21, result_offset integer default 0
) returns table (
  product_id uuid, product_source text, product_name text, brand_name text,
  product_category_id uuid, category_name text, category_icon_key text,
  product_icon_key text, product_color_hex text, primary_image_path text,
  energy_kcal numeric, reference_value numeric, reference_unit text,
  verification_status text, product_updated_at timestamptz
) language plpgsql security invoker set search_path = '' stable as $$
declare
  v_user uuid := (select auth.uid());
  v_query text := case when nullif(btrim(search_query), '') is null then null else public.normalize_name(search_query) end;
  v_category_id uuid := category_id;
  v_source_filter text := source_filter;
  v_result_limit integer := result_limit;
  v_result_offset integer := result_offset;
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if v_source_filter not in ('all','global','custom') or v_result_limit < 1 or v_result_limit > 51 or v_result_offset < 0
    then raise exception 'invalid_search_parameters' using errcode = '22023'; end if;
  return query select p.id, p.source, p.name,
    case when p.source='global' then b.name else coalesce(b.name,p.custom_brand_name) end,
    p.category_id, c.name, c.icon_key, p.icon_key, p.color_hex, image.storage_path,
    energy.amount, profile.reference_value, profile.reference_unit,
    case when p.source='global' then p.verification_status end, p.updated_at
  from public.products p join public.categories c on c.id=p.category_id and c.is_active
  left join public.brands b on b.id=p.brand_id
  join public.product_nutrition_profiles profile on profile.product_id=p.id
  join public.product_nutrients energy on energy.product_id=p.id and energy.nutrient_code='energyKcal'
  left join lateral (select pi.storage_path from public.product_images pi where pi.product_id=p.id
    order by pi.is_primary desc,pi.sort_order,pi.id limit 1) image on true
  where p.is_active and (p.source='global' or (p.source='custom' and p.owner_user_id=v_user))
    and (v_source_filter='all' or p.source=v_source_filter) and (v_category_id is null or p.category_id=v_category_id)
    and (v_query is null or p.normalized_name like '%'||v_query||'%')
  order by case when v_query is null then 0 when p.normalized_name=v_query and p.source='custom' then 0
    when p.normalized_name=v_query then 1 when p.normalized_name like v_query||'%' and p.source='custom' then 2
    when p.normalized_name like v_query||'%' then 3 when p.source='custom' then 4 else 5 end,
    p.normalized_name,case when p.source='custom' then 0 else 1 end,p.id
  limit v_result_limit offset v_result_offset;
end $$;
revoke all on function public.search_available_products(text,uuid,text,integer,integer) from public,anon;
grant execute on function public.search_available_products(text,uuid,text,integer,integer) to authenticated;

drop function public.list_saved_products(text,integer);
create function public.list_saved_products(p_kind text,p_limit integer default 50)
returns table (
  product_id uuid,product_source text,product_name text,brand_name text,
  product_category_id uuid,category_name text,category_icon_key text,
  product_icon_key text,product_color_hex text,primary_image_path text,
  energy_kcal numeric,reference_value numeric,reference_unit text,
  verification_status text,product_updated_at timestamptz,saved_at timestamptz,usage_count integer
) language plpgsql security invoker set search_path='' stable as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'authentication_required' using errcode='42501'; end if;
  if p_kind not in ('favorites','recent') or p_limit<1 or p_limit>100
    then raise exception 'invalid_saved_product_filter' using errcode='22023'; end if;
  return query with saved as (
    select f.product_id,f.product_source,f.created_at saved_at,null::integer usage_count
      from public.favorite_products f where p_kind='favorites' and f.user_id=v_user
    union all select r.product_id,r.product_source,r.last_used_at,r.usage_count
      from public.recent_products r where p_kind='recent' and r.user_id=v_user)
  select p.id,p.source,p.name,coalesce(b.name,p.custom_brand_name),p.category_id,c.name,c.icon_key,
    p.icon_key,p.color_hex,image.storage_path,energy.amount,profile.reference_value,profile.reference_unit,
    case when p.source='global' then p.verification_status end,p.updated_at,saved.saved_at,saved.usage_count
  from saved join public.products p on p.id=saved.product_id and p.source=saved.product_source
  join public.categories c on c.id=p.category_id and c.is_active left join public.brands b on b.id=p.brand_id
  join public.product_nutrition_profiles profile on profile.product_id=p.id
  join public.product_nutrients energy on energy.product_id=p.id and energy.nutrient_code='energyKcal'
  left join lateral (select pi.storage_path from public.product_images pi where pi.product_id=p.id
    order by pi.is_primary desc,pi.sort_order,pi.id limit 1) image on true
  where p.is_active and (p.source='global' or p.owner_user_id=v_user)
  order by saved.saved_at desc limit p_limit;
end $$;
revoke all on function public.list_saved_products(text,integer) from public,anon;
grant execute on function public.list_saved_products(text,integer) to authenticated;
