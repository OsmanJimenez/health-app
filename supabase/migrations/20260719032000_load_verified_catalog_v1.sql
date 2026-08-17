-- GENERATED FILE. DO NOT EDIT MANUALLY.
-- Source: supabase/catalog/catalog.v1.json
-- Catalog version: 1.0.0
-- Dataset: USDA FoodData Central (Foundation Foods / SR Legacy)
-- Consulted: 2026-07-18; license: CC0 1.0 Universal
-- https://fdc.nal.usda.gov/

begin;

insert into public.nutrients (code, name, unit) values
  ('energyKcal', 'Energía', 'kilocalorie'),
  ('protein', 'Proteína', 'gram'),
  ('carbohydrates', 'Carbohidratos', 'gram'),
  ('fat', 'Grasas', 'gram'),
  ('fiber', 'Fibra', 'gram'),
  ('sugar', 'Azúcar', 'gram'),
  ('sodium', 'Sodio', 'milligram')
on conflict (code) do update set name = excluded.name, unit = excluded.unit;

insert into public.categories (id, name, slug, icon_key, is_active) values
  ('10000000-0000-4000-8000-000000000001', 'Frutas', 'frutas', 'fruit', true),
  ('10000000-0000-4000-8000-000000000002', 'Verduras', 'verduras', 'vegetable', true),
  ('10000000-0000-4000-8000-000000000003', 'Cereales y granos', 'cereales-y-granos', 'grain', true),
  ('10000000-0000-4000-8000-000000000004', 'Carnes', 'carnes', 'protein', true),
  ('10000000-0000-4000-8000-000000000005', 'Pescados y mariscos', 'pescados-y-mariscos', 'fish', true),
  ('10000000-0000-4000-8000-000000000006', 'Huevos', 'huevos', 'egg', true),
  ('10000000-0000-4000-8000-000000000007', 'Lácteos', 'lacteos', 'dairy', true),
  ('10000000-0000-4000-8000-000000000008', 'Bebidas', 'bebidas', 'drink', true),
  ('10000000-0000-4000-8000-000000000009', 'Panadería', 'panaderia', 'bread', true),
  ('10000000-0000-4000-8000-000000000010', 'Snacks', 'snacks', 'snack', true),
  ('10000000-0000-4000-8000-000000000011', 'Comidas preparadas', 'comidas-preparadas', 'meal', true),
  ('10000000-0000-4000-8000-000000000012', 'Otros', 'otros', 'other', true)
on conflict (id) do update set name = excluded.name, slug = excluded.slug, icon_key = excluded.icon_key, is_active = true;

insert into public.products
  (id, source, owner_user_id, name, description, category_id, brand_id, barcode, verification_status, is_active) values
  ('30000000-0000-4000-8000-000000000001', 'global', null, 'Manzana con piel, cruda', 'Alimento genérico. Fuente USDA FoodData Central, FDC 171688.', '10000000-0000-4000-8000-000000000001', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000002', 'global', null, 'Banano crudo', 'Alimento genérico. Fuente USDA FoodData Central, FDC 173944.', '10000000-0000-4000-8000-000000000001', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000003', 'global', null, 'Arroz blanco de grano largo, cocido', 'Arroz enriquecido cocido. Fuente USDA FoodData Central, FDC 168878.', '10000000-0000-4000-8000-000000000003', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000004', 'global', null, 'Avena regular o rápida, seca', 'Cereal de avena sin fortificar. Fuente USDA FoodData Central, FDC 173904.', '10000000-0000-4000-8000-000000000003', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000005', 'global', null, 'Pechuga de pollo sin piel, asada', 'Carne solamente, cocida y asada. Fuente USDA FoodData Central, FDC 171477.', '10000000-0000-4000-8000-000000000004', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000006', 'global', null, 'Huevo entero cocido', 'Huevo entero cocido duro. Fuente USDA FoodData Central, FDC 173424.', '10000000-0000-4000-8000-000000000006', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000007', 'global', null, 'Leche entera', 'Leche con 3,25 % de grasa y vitamina D añadida. Fuente USDA FoodData Central, FDC 746782.', '10000000-0000-4000-8000-000000000007', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000008', 'global', null, 'Yogur griego natural sin grasa', 'Yogur griego natural. Fuente USDA FoodData Central, FDC 330137.', '10000000-0000-4000-8000-000000000007', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000009', 'global', null, 'Jugo de naranja crudo', 'Jugo de naranja sin adiciones. Fuente USDA FoodData Central, FDC 169098.', '10000000-0000-4000-8000-000000000008', null, null, 'verified', true),
  ('30000000-0000-4000-8000-000000000010', 'global', null, 'Pan integral comercial', 'Pan de trigo integral preparado comercialmente. Fuente USDA FoodData Central, FDC 172688.', '10000000-0000-4000-8000-000000000009', null, null, 'verified', true)
on conflict (id) do update set
  source = 'global', owner_user_id = null, name = excluded.name, description = excluded.description,
  category_id = excluded.category_id, brand_id = excluded.brand_id, barcode = excluded.barcode,
  verification_status = excluded.verification_status, is_active = true;

insert into public.product_nutrition_profiles
  (product_id, reference_value, reference_unit, source_updated_at) values
  ('30000000-0000-4000-8000-000000000001', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000002', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000003', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000004', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000005', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000006', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000007', 100, 'gram', '2019-12-16T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000008', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000009', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz),
  ('30000000-0000-4000-8000-000000000010', 100, 'gram', '2019-04-01T00:00:00Z'::timestamptz)
on conflict (product_id) do update set reference_value = excluded.reference_value,
  reference_unit = excluded.reference_unit, source_updated_at = excluded.source_updated_at;

delete from public.product_nutrients
where product_id in (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000003',
  '30000000-0000-4000-8000-000000000004',
  '30000000-0000-4000-8000-000000000005',
  '30000000-0000-4000-8000-000000000006',
  '30000000-0000-4000-8000-000000000007',
  '30000000-0000-4000-8000-000000000008',
  '30000000-0000-4000-8000-000000000009',
  '30000000-0000-4000-8000-000000000010'
);

insert into public.product_nutrients (product_id, nutrient_code, amount) values
  ('30000000-0000-4000-8000-000000000001', 'energyKcal', 52),
  ('30000000-0000-4000-8000-000000000001', 'protein', 0.26),
  ('30000000-0000-4000-8000-000000000001', 'carbohydrates', 13.8),
  ('30000000-0000-4000-8000-000000000001', 'fat', 0.17),
  ('30000000-0000-4000-8000-000000000001', 'fiber', 2.4),
  ('30000000-0000-4000-8000-000000000001', 'sugar', 10.4),
  ('30000000-0000-4000-8000-000000000001', 'sodium', 1),
  ('30000000-0000-4000-8000-000000000002', 'energyKcal', 89),
  ('30000000-0000-4000-8000-000000000002', 'protein', 1.09),
  ('30000000-0000-4000-8000-000000000002', 'carbohydrates', 22.8),
  ('30000000-0000-4000-8000-000000000002', 'fat', 0.33),
  ('30000000-0000-4000-8000-000000000002', 'fiber', 2.6),
  ('30000000-0000-4000-8000-000000000002', 'sugar', 12.2),
  ('30000000-0000-4000-8000-000000000002', 'sodium', 1),
  ('30000000-0000-4000-8000-000000000003', 'energyKcal', 130),
  ('30000000-0000-4000-8000-000000000003', 'protein', 2.69),
  ('30000000-0000-4000-8000-000000000003', 'carbohydrates', 28.2),
  ('30000000-0000-4000-8000-000000000003', 'fat', 0.28),
  ('30000000-0000-4000-8000-000000000003', 'fiber', 0.4),
  ('30000000-0000-4000-8000-000000000003', 'sugar', 0.05),
  ('30000000-0000-4000-8000-000000000003', 'sodium', 1),
  ('30000000-0000-4000-8000-000000000004', 'energyKcal', 379),
  ('30000000-0000-4000-8000-000000000004', 'protein', 13.2),
  ('30000000-0000-4000-8000-000000000004', 'carbohydrates', 67.7),
  ('30000000-0000-4000-8000-000000000004', 'fat', 6.52),
  ('30000000-0000-4000-8000-000000000004', 'fiber', 10.1),
  ('30000000-0000-4000-8000-000000000004', 'sugar', 0.99),
  ('30000000-0000-4000-8000-000000000004', 'sodium', 6),
  ('30000000-0000-4000-8000-000000000005', 'energyKcal', 165),
  ('30000000-0000-4000-8000-000000000005', 'protein', 31),
  ('30000000-0000-4000-8000-000000000005', 'carbohydrates', 0),
  ('30000000-0000-4000-8000-000000000005', 'fat', 3.57),
  ('30000000-0000-4000-8000-000000000005', 'fiber', 0),
  ('30000000-0000-4000-8000-000000000005', 'sugar', 0),
  ('30000000-0000-4000-8000-000000000005', 'sodium', 74),
  ('30000000-0000-4000-8000-000000000006', 'energyKcal', 155),
  ('30000000-0000-4000-8000-000000000006', 'protein', 12.6),
  ('30000000-0000-4000-8000-000000000006', 'carbohydrates', 1.12),
  ('30000000-0000-4000-8000-000000000006', 'fat', 10.6),
  ('30000000-0000-4000-8000-000000000006', 'fiber', 0),
  ('30000000-0000-4000-8000-000000000006', 'sugar', 1.12),
  ('30000000-0000-4000-8000-000000000006', 'sodium', 124),
  ('30000000-0000-4000-8000-000000000007', 'energyKcal', 60),
  ('30000000-0000-4000-8000-000000000007', 'protein', 3.27),
  ('30000000-0000-4000-8000-000000000007', 'carbohydrates', 4.63),
  ('30000000-0000-4000-8000-000000000007', 'fat', 3.2),
  ('30000000-0000-4000-8000-000000000007', 'sodium', 38),
  ('30000000-0000-4000-8000-000000000008', 'energyKcal', 61),
  ('30000000-0000-4000-8000-000000000008', 'protein', 10.3),
  ('30000000-0000-4000-8000-000000000008', 'carbohydrates', 3.64),
  ('30000000-0000-4000-8000-000000000008', 'fat', 0.37),
  ('30000000-0000-4000-8000-000000000008', 'sodium', 36),
  ('30000000-0000-4000-8000-000000000009', 'energyKcal', 45),
  ('30000000-0000-4000-8000-000000000009', 'protein', 0.7),
  ('30000000-0000-4000-8000-000000000009', 'carbohydrates', 10.4),
  ('30000000-0000-4000-8000-000000000009', 'fat', 0.2),
  ('30000000-0000-4000-8000-000000000009', 'fiber', 0.2),
  ('30000000-0000-4000-8000-000000000009', 'sugar', 8.4),
  ('30000000-0000-4000-8000-000000000009', 'sodium', 1),
  ('30000000-0000-4000-8000-000000000010', 'energyKcal', 252),
  ('30000000-0000-4000-8000-000000000010', 'protein', 12.4),
  ('30000000-0000-4000-8000-000000000010', 'carbohydrates', 42.7),
  ('30000000-0000-4000-8000-000000000010', 'fat', 3.5),
  ('30000000-0000-4000-8000-000000000010', 'fiber', 6),
  ('30000000-0000-4000-8000-000000000010', 'sugar', 4.34),
  ('30000000-0000-4000-8000-000000000010', 'sodium', 455)
on conflict (product_id, nutrient_code) do update set amount = excluded.amount;

delete from public.product_servings
where product_id in (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000003',
  '30000000-0000-4000-8000-000000000004',
  '30000000-0000-4000-8000-000000000005',
  '30000000-0000-4000-8000-000000000006',
  '30000000-0000-4000-8000-000000000007',
  '30000000-0000-4000-8000-000000000008',
  '30000000-0000-4000-8000-000000000009',
  '30000000-0000-4000-8000-000000000010'
);

insert into public.product_servings
  (id, product_id, label, equivalent_value, equivalent_unit, is_default) values
  ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '1 unidad mediana', 182, 'gram', true),
  ('40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002', '1 unidad mediana', 118, 'gram', true),
  ('40000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000003', '1 taza', 158, 'gram', true),
  ('40000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000004', '1 taza', 81, 'gram', true),
  ('40000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000005', '1/2 pechuga sin piel ni hueso', 86, 'gram', true),
  ('40000000-0000-4000-8000-000000000006', '30000000-0000-4000-8000-000000000006', '1 unidad grande', 50, 'gram', true),
  ('40000000-0000-4000-8000-000000000007', '30000000-0000-4000-8000-000000000007', '1 taza', 249, 'gram', true),
  ('40000000-0000-4000-8000-000000000008', '30000000-0000-4000-8000-000000000008', '1 envase', 170, 'gram', true),
  ('40000000-0000-4000-8000-000000000009', '30000000-0000-4000-8000-000000000009', '1 taza', 248, 'gram', true),
  ('40000000-0000-4000-8000-000000000010', '30000000-0000-4000-8000-000000000010', '1 rebanada', 32, 'gram', true)
on conflict (id) do update set label = excluded.label, equivalent_value = excluded.equivalent_value,
  equivalent_unit = excluded.equivalent_unit, is_default = excluded.is_default;

update public.products set is_active = false
where source = 'global' and id in (
  '30000000-0000-4000-8000-000000000011',
  '30000000-0000-4000-8000-000000000012',
  '30000000-0000-4000-8000-000000000013',
  '30000000-0000-4000-8000-000000000014',
  '30000000-0000-4000-8000-000000000015',
  '30000000-0000-4000-8000-000000000016',
  '30000000-0000-4000-8000-000000000017',
  '30000000-0000-4000-8000-000000000018',
  '30000000-0000-4000-8000-000000000019',
  '30000000-0000-4000-8000-000000000020',
  '30000000-0000-4000-8000-000000000021',
  '30000000-0000-4000-8000-000000000022',
  '30000000-0000-4000-8000-000000000023',
  '30000000-0000-4000-8000-000000000024',
  '30000000-0000-4000-8000-000000000025',
  '30000000-0000-4000-8000-000000000026',
  '30000000-0000-4000-8000-000000000027',
  '30000000-0000-4000-8000-000000000028',
  '30000000-0000-4000-8000-000000000029',
  '30000000-0000-4000-8000-000000000030'
);

commit;
