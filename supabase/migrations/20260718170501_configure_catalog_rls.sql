alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.nutrients enable row level security;
alter table public.products enable row level security;
alter table public.product_nutrition_profiles enable row level security;
alter table public.product_nutrients enable row level security;
alter table public.product_servings enable row level security;
alter table public.product_images enable row level security;

revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;
grant select on public.categories, public.brands, public.nutrients to authenticated;
grant select, insert, update, delete on public.products, public.product_nutrition_profiles,
  public.product_nutrients, public.product_servings, public.product_images to authenticated;

create policy categories_authenticated_read on public.categories for select to authenticated using (true);
create policy brands_authenticated_read on public.brands for select to authenticated using (true);
create policy nutrients_authenticated_read on public.nutrients for select to authenticated using (true);

create policy products_authenticated_read on public.products for select to authenticated
using ((source = 'global' and is_active) or (source = 'custom' and owner_user_id = (select auth.uid())));
create policy products_owner_insert on public.products for insert to authenticated
with check (source = 'custom' and owner_user_id = (select auth.uid()) and verification_status = 'unverified');
create policy products_owner_update on public.products for update to authenticated
using (source = 'custom' and owner_user_id = (select auth.uid()))
with check (source = 'custom' and owner_user_id = (select auth.uid()) and verification_status = 'unverified');
create policy products_owner_delete on public.products for delete to authenticated
using (source = 'custom' and owner_user_id = (select auth.uid()));

create policy profiles_authenticated_read on public.product_nutrition_profiles for select to authenticated
using (exists (select 1 from public.products p where p.id = product_id and ((p.source = 'global' and p.is_active) or (p.source = 'custom' and p.owner_user_id = (select auth.uid())))));
create policy profiles_owner_insert on public.product_nutrition_profiles for insert to authenticated
with check (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
create policy profiles_owner_update on public.product_nutrition_profiles for update to authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())))
with check (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
create policy profiles_owner_delete on public.product_nutrition_profiles for delete to authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));

create policy nutrients_authenticated_read_children on public.product_nutrients for select to authenticated
using (exists (select 1 from public.products p where p.id = product_id and ((p.source = 'global' and p.is_active) or (p.source = 'custom' and p.owner_user_id = (select auth.uid())))));
create policy nutrients_owner_insert_children on public.product_nutrients for insert to authenticated
with check (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
create policy nutrients_owner_update_children on public.product_nutrients for update to authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())))
with check (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
create policy nutrients_owner_delete_children on public.product_nutrients for delete to authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));

create policy servings_authenticated_read on public.product_servings for select to authenticated
using (exists (select 1 from public.products p where p.id = product_id and ((p.source = 'global' and p.is_active) or (p.source = 'custom' and p.owner_user_id = (select auth.uid())))));
create policy servings_owner_insert on public.product_servings for insert to authenticated
with check (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
create policy servings_owner_update on public.product_servings for update to authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())))
with check (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
create policy servings_owner_delete on public.product_servings for delete to authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));

create policy images_authenticated_read on public.product_images for select to authenticated
using (exists (select 1 from public.products p where p.id = product_id and ((p.source = 'global' and p.is_active) or (p.source = 'custom' and p.owner_user_id = (select auth.uid())))));
create policy images_owner_insert on public.product_images for insert to authenticated
with check (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
create policy images_owner_update on public.product_images for update to authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())))
with check (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
create policy images_owner_delete on public.product_images for delete to authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.source = 'custom' and p.owner_user_id = (select auth.uid())));
