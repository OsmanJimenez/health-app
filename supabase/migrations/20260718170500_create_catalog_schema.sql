create extension if not exists pg_trgm with schema extensions;

create function public.normalize_name(value text)
returns text
language sql
immutable
strict
set search_path = ''
as $$ select lower(regexp_replace(btrim(value), '\s+', ' ', 'g')) $$;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$ begin new.updated_at = now(); return new; end $$;

create table public.categories (
  id uuid primary key default gen_random_uuid(), name text not null check (btrim(name) <> ''),
  normalized_name text generated always as (public.normalize_name(name)) stored,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'), description text,
  icon_key text, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.brands (
  id uuid primary key default gen_random_uuid(), name text not null check (btrim(name) <> ''),
  normalized_name text generated always as (public.normalize_name(name)) stored,
  is_active boolean not null default true, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), unique (normalized_name)
);
create table public.nutrients (
  code text primary key check (code in ('energyKcal','protein','carbohydrates','fat','fiber','sugar','sodium')),
  name text not null check (btrim(name) <> ''), unit text not null,
  is_active boolean not null default true, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((code = 'energyKcal' and unit = 'kilocalorie') or
    (code in ('protein','carbohydrates','fat','fiber','sugar') and unit = 'gram') or
    (code = 'sodium' and unit = 'milligram'))
);
create table public.products (
  id uuid primary key default gen_random_uuid(), source text not null check (source in ('global','custom')),
  owner_user_id uuid references auth.users(id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  normalized_name text generated always as (public.normalize_name(name)) stored,
  description text, category_id uuid not null references public.categories(id),
  brand_id uuid references public.brands(id), barcode text check (barcode is null or btrim(barcode) <> ''),
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified')),
  is_active boolean not null default true, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((source = 'global' and owner_user_id is null) or
    (source = 'custom' and owner_user_id is not null and verification_status = 'unverified'))
);
create table public.product_nutrition_profiles (
  product_id uuid primary key references public.products(id) on delete cascade,
  reference_value numeric(14,4) not null check (reference_value > 0),
  reference_unit text not null check (reference_unit in ('milligram','gram','kilogram','milliliter','liter','unit','serving')),
  source_updated_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.product_nutrients (
  product_id uuid not null references public.products(id) on delete cascade,
  nutrient_code text not null references public.nutrients(code), amount numeric(14,4) not null check (amount >= 0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (product_id, nutrient_code)
);
create table public.product_servings (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  label text not null check (btrim(label) <> ''), equivalent_value numeric(14,4) not null check (equivalent_value > 0),
  equivalent_unit text not null check (equivalent_unit in ('milligram','gram','kilogram','milliliter','liter','unit','serving')),
  is_default boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.product_images (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null unique check (btrim(storage_path) <> ''), alt_text text,
  sort_order integer not null default 0 check (sort_order >= 0), is_primary boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create unique index categories_normalized_name_uidx on public.categories (normalized_name);
create index categories_normalized_name_trgm_idx on public.categories using gin (normalized_name extensions.gin_trgm_ops);
create index brands_normalized_name_trgm_idx on public.brands using gin (normalized_name extensions.gin_trgm_ops);
create index products_source_idx on public.products (source);
create index products_owner_user_id_idx on public.products (owner_user_id);
create index products_category_id_idx on public.products (category_id);
create index products_brand_id_idx on public.products (brand_id);
create index products_is_active_idx on public.products (is_active);
create index products_normalized_name_idx on public.products (normalized_name);
create index products_normalized_name_trgm_idx on public.products using gin (normalized_name extensions.gin_trgm_ops);
create unique index products_global_barcode_uidx on public.products (barcode) where source = 'global' and barcode is not null;
create unique index products_custom_barcode_uidx on public.products (owner_user_id, barcode) where source = 'custom' and barcode is not null;
create index product_nutrients_code_idx on public.product_nutrients (nutrient_code);
create index product_servings_product_idx on public.product_servings (product_id);
create unique index product_servings_default_uidx on public.product_servings (product_id) where is_default;
create index product_images_product_idx on public.product_images (product_id);
create unique index product_images_primary_uidx on public.product_images (product_id) where is_primary;

create trigger categories_updated_at before update on public.categories for each row execute function public.set_updated_at();
create trigger brands_updated_at before update on public.brands for each row execute function public.set_updated_at();
create trigger nutrients_updated_at before update on public.nutrients for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger profiles_updated_at before update on public.product_nutrition_profiles for each row execute function public.set_updated_at();
create trigger product_nutrients_updated_at before update on public.product_nutrients for each row execute function public.set_updated_at();
create trigger product_servings_updated_at before update on public.product_servings for each row execute function public.set_updated_at();
create trigger product_images_updated_at before update on public.product_images for each row execute function public.set_updated_at();

create function public.create_custom_product(
  p_name text, p_description text, p_category_id uuid, p_brand_id text, p_barcode text,
  p_reference_value numeric, p_reference_unit text, p_source_updated_at text,
  p_nutrients jsonb, p_servings jsonb, p_image_paths jsonb default '[]'::jsonb
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare v_product_id uuid; nutrient jsonb; serving jsonb; image_item jsonb;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  insert into public.products (source, owner_user_id, name, description, category_id, brand_id, barcode)
  values ('custom', (select auth.uid()), p_name, nullif(p_description, ''), p_category_id,
    nullif(p_brand_id, '')::uuid, nullif(p_barcode, '')) returning id into v_product_id;
  insert into public.product_nutrition_profiles (product_id, reference_value, reference_unit, source_updated_at)
  values (v_product_id, p_reference_value, p_reference_unit, nullif(p_source_updated_at, '')::timestamptz);
  for nutrient in select value from jsonb_array_elements(p_nutrients) loop
    insert into public.product_nutrients (product_id, nutrient_code, amount)
    values (v_product_id, nutrient->>'code', (nutrient->>'amount')::numeric);
  end loop;
  if not exists (select 1 from public.product_nutrients where product_nutrients.product_id = v_product_id and nutrient_code = 'energyKcal') then
    raise exception 'Energy nutrient is required' using errcode = '23514';
  end if;
  for serving in select value from jsonb_array_elements(p_servings) loop
    insert into public.product_servings (product_id, label, equivalent_value, equivalent_unit, is_default)
    values (v_product_id, serving->>'label', (serving->>'value')::numeric, serving->>'unit', coalesce((serving->>'isDefault')::boolean, false));
  end loop;
  for image_item in select value from jsonb_array_elements(p_image_paths) loop
    insert into public.product_images (product_id, storage_path, alt_text, sort_order, is_primary)
    values (v_product_id, image_item->>'path', image_item->>'altText', coalesce((image_item->>'sortOrder')::integer, 0), coalesce((image_item->>'isPrimary')::boolean, false));
  end loop;
  return v_product_id;
end $$;

revoke all on function public.create_custom_product(text,text,uuid,text,text,numeric,text,text,jsonb,jsonb,jsonb) from public, anon;
grant execute on function public.create_custom_product(text,text,uuid,text,text,numeric,text,text,jsonb,jsonb,jsonb) to authenticated;
