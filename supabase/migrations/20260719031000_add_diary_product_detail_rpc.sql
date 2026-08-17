create function public.get_product_for_diary(p_product_id uuid, p_product_source text)
returns jsonb language plpgsql security invoker set search_path = '' stable as $$
declare v_user uuid := (select auth.uid()); v_result jsonb;
begin
  if v_user is null then raise exception 'authentication_required' using errcode='42501'; end if;
  if p_product_source not in ('global','custom') then raise exception 'invalid_product_source' using errcode='22023'; end if;
  select jsonb_build_object(
    'product', to_jsonb(p),
    'profile', to_jsonb(profile),
    'nutrients', coalesce((select jsonb_agg(to_jsonb(n) order by n.nutrient_code) from public.product_nutrients n where n.product_id=p.id),'[]'::jsonb),
    'servings', coalesce((select jsonb_agg(to_jsonb(s) order by s.created_at) from public.product_servings s where s.product_id=p.id),'[]'::jsonb),
    'images', coalesce((select jsonb_agg(to_jsonb(i) order by i.sort_order,i.id) from public.product_images i where i.product_id=p.id),'[]'::jsonb),
    'brand', case when brand.id is null then null else to_jsonb(brand) end
  ) into v_result
  from public.products p
  join public.product_nutrition_profiles profile on profile.product_id=p.id
  left join public.brands brand on brand.id=p.brand_id
  where p.id=p_product_id and p.source=p_product_source and p.is_active
    and (p.source='global' or p.owner_user_id=v_user);
  if v_result is null then raise exception 'product_unavailable_for_diary' using errcode='P0002'; end if;
  return v_result;
end $$;
revoke all on function public.get_product_for_diary(uuid,text) from public,anon;
grant execute on function public.get_product_for_diary(uuid,text) to authenticated;
