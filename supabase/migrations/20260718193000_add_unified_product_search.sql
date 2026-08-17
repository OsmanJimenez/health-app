create function public.search_available_products(
  search_query text default null,
  category_id uuid default null,
  source_filter text default 'all',
  result_limit integer default 21,
  result_offset integer default 0
) returns table (
  product_id uuid,
  product_source text,
  product_name text,
  brand_name text,
  product_category_id uuid,
  category_name text,
  category_icon_key text,
  primary_image_path text,
  energy_kcal numeric,
  reference_value numeric,
  reference_unit text,
  verification_status text,
  product_updated_at timestamptz
) language plpgsql security invoker set search_path = '' stable as $$
declare
  v_user uuid := (select auth.uid());
  v_query text := case when nullif(btrim(search_query), '') is null then null
    else public.normalize_name(search_query) end;
  v_category_id uuid := category_id;
  v_source_filter text := source_filter;
  v_result_limit integer := result_limit;
  v_result_offset integer := result_offset;
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if v_source_filter not in ('all', 'global', 'custom') then
    raise exception 'invalid_source_filter' using errcode = '22023';
  end if;
  if v_result_limit < 1 or v_result_limit > 51 or v_result_offset < 0 then
    raise exception 'invalid_pagination' using errcode = '22023';
  end if;

  return query
  select p.id, p.source, p.name,
    case when p.source = 'global' then b.name else coalesce(b.name, p.custom_brand_name) end,
    p.category_id, c.name, c.icon_key, image.storage_path, energy.amount,
    profile.reference_value, profile.reference_unit,
    case when p.source = 'global' then p.verification_status else null end,
    p.updated_at
  from public.products p
  join public.categories c on c.id = p.category_id and c.is_active
  left join public.brands b on b.id = p.brand_id
  join public.product_nutrition_profiles profile on profile.product_id = p.id
  join public.product_nutrients energy on energy.product_id = p.id and energy.nutrient_code = 'energyKcal'
  left join lateral (
    select pi.storage_path from public.product_images pi where pi.product_id = p.id
    order by pi.is_primary desc, pi.sort_order, pi.id limit 1
  ) image on true
  where p.is_active
    and ((p.source = 'global') or (p.source = 'custom' and p.owner_user_id = v_user))
    and (v_source_filter = 'all' or p.source = v_source_filter)
    and (v_category_id is null or p.category_id = v_category_id)
    and (v_query is null or p.normalized_name like '%' || v_query || '%')
  order by
    case when v_query is null then 0
      when p.normalized_name = v_query and p.source = 'custom' then 0
      when p.normalized_name = v_query and p.source = 'global' then 1
      when p.normalized_name like v_query || '%' and p.source = 'custom' then 2
      when p.normalized_name like v_query || '%' and p.source = 'global' then 3
      when p.source = 'custom' then 4 else 5 end,
    p.normalized_name,
    case when p.source = 'custom' then 0 else 1 end,
    p.id
  limit v_result_limit offset v_result_offset;
end $$;

comment on function public.search_available_products(text,uuid,text,integer,integer) is
  'Searches active global and current-user custom products using one ranked page.';
revoke all on function public.search_available_products(text,uuid,text,integer,integer) from public, anon;
grant execute on function public.search_available_products(text,uuid,text,integer,integer) to authenticated;
