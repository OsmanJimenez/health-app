create table public.favorite_products (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  product_source text not null check (product_source in ('global', 'custom')),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id, product_source)
);

create table public.recent_products (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  product_source text not null check (product_source in ('global', 'custom')),
  last_used_at timestamptz not null default now(),
  usage_count integer not null default 1 check (usage_count >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id, product_source)
);

create index recent_products_user_last_used_idx
  on public.recent_products (user_id, last_used_at desc);

alter table public.favorite_products enable row level security;
alter table public.recent_products enable row level security;

create policy favorite_products_select_own on public.favorite_products for select to authenticated
using (user_id = (select auth.uid()));
create policy recent_products_select_own on public.recent_products for select to authenticated
using (user_id = (select auth.uid()));

revoke all on public.favorite_products, public.recent_products from public, anon;
revoke insert, update, delete on public.favorite_products, public.recent_products from authenticated;
grant select on public.favorite_products, public.recent_products to authenticated;

create function public.set_product_favorite(p_product_id uuid, p_product_source text, p_favorite boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if p_product_source not in ('global', 'custom') then
    raise exception 'invalid_product_source' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.products p where p.id = p_product_id and p.source = p_product_source
      and p.is_active and (p.source = 'global' or p.owner_user_id = v_user)
  ) then raise exception 'product_not_available' using errcode = 'P0002'; end if;
  if p_favorite then
    insert into public.favorite_products(user_id, product_id, product_source)
    values (v_user, p_product_id, p_product_source) on conflict do nothing;
  else
    delete from public.favorite_products
    where user_id = v_user and product_id = p_product_id and product_source = p_product_source;
  end if;
end $$;

create function public.register_recent_product_usage() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.recent_products(user_id, product_id, product_source, last_used_at, usage_count)
  values (new.user_id, new.product_id, new.product_source_snapshot, now(), 1)
  on conflict (user_id, product_id, product_source) do update
    set last_used_at = excluded.last_used_at,
        usage_count = public.recent_products.usage_count + 1,
        updated_at = now();
  return new;
end $$;

create trigger food_diary_register_recent after insert on public.food_diary_entries
for each row execute function public.register_recent_product_usage();

create function public.list_saved_products(p_kind text, p_limit integer default 50)
returns table (
  product_id uuid, product_source text, product_name text, brand_name text,
  product_category_id uuid, category_name text, category_icon_key text,
  primary_image_path text, energy_kcal numeric, reference_value numeric,
  reference_unit text, verification_status text, product_updated_at timestamptz,
  saved_at timestamptz, usage_count integer
) language plpgsql security invoker set search_path = '' stable as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if p_kind not in ('favorites', 'recent') or p_limit < 1 or p_limit > 100 then
    raise exception 'invalid_saved_product_filter' using errcode = '22023';
  end if;
  return query
  with saved as (
    select f.product_id, f.product_source, f.created_at as saved_at, null::integer usage_count
    from public.favorite_products f where p_kind = 'favorites' and f.user_id = v_user
    union all
    select r.product_id, r.product_source, r.last_used_at, r.usage_count
    from public.recent_products r where p_kind = 'recent' and r.user_id = v_user
  )
  select p.id, p.source, p.name, coalesce(b.name, p.custom_brand_name), p.category_id,
    c.name, c.icon_key, image.storage_path, energy.amount, profile.reference_value,
    profile.reference_unit, case when p.source = 'global' then p.verification_status end,
    p.updated_at, saved.saved_at, saved.usage_count
  from saved join public.products p on p.id = saved.product_id and p.source = saved.product_source
  join public.categories c on c.id = p.category_id and c.is_active
  left join public.brands b on b.id = p.brand_id
  join public.product_nutrition_profiles profile on profile.product_id = p.id
  join public.product_nutrients energy on energy.product_id = p.id and energy.nutrient_code = 'energyKcal'
  left join lateral (
    select pi.storage_path from public.product_images pi where pi.product_id = p.id
    order by pi.is_primary desc, pi.sort_order, pi.id limit 1
  ) image on true
  where p.is_active and (p.source = 'global' or p.owner_user_id = v_user)
  order by saved.saved_at desc limit p_limit;
end $$;

revoke all on function public.set_product_favorite(uuid,text,boolean),
  public.list_saved_products(text,integer) from public, anon;
grant execute on function public.set_product_favorite(uuid,text,boolean),
  public.list_saved_products(text,integer) to authenticated;
revoke all on function public.register_recent_product_usage() from public, anon, authenticated;
