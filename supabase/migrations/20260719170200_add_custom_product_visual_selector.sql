create function public.set_custom_product_visual(
  p_product_id uuid, p_icon_key text, p_color_hex text
) returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if p_icon_key !~ '^[a-z][a-z0-9-]{1,39}$' or p_color_hex !~ '^#[0-9A-F]{6}$'
    then raise exception 'invalid_product_visual' using errcode = '23514'; end if;
  update public.products set icon_key = p_icon_key, color_hex = p_color_hex, updated_at = now()
  where id = p_product_id and source = 'custom' and owner_user_id = v_user and is_active;
  if not found then raise exception 'product_not_found' using errcode = 'P0002'; end if;
  return true;
end $$;
revoke all on function public.set_custom_product_visual(uuid,text,text) from public,anon;
grant execute on function public.set_custom_product_visual(uuid,text,text) to authenticated;
