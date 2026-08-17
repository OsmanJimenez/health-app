import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, relative } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const catalogFlag = args.indexOf('--catalog');
const catalogDirectory = resolve(root, 'supabase/catalog');

const catalogFiles = (await readdir(catalogDirectory))
  .map((name) => ({
    name,
    match: /^catalog\.v(\d+)\.json$/.exec(name),
  }))
  .filter((entry) => entry.match)
  .sort((left, right) => Number(right.match[1]) - Number(left.match[1]));

if (catalogFlag >= 0 && !args[catalogFlag + 1]) {
  console.error('--catalog requiere una ruta de archivo.');
  process.exit(1);
}

if (catalogFlag < 0 && catalogFiles.length === 0) {
  console.error(
    'No se encontraron archivos supabase/catalog/catalog.vN.json.',
  );
  process.exit(1);
}

const sourcePath =
  catalogFlag >= 0
    ? resolve(root, args[catalogFlag + 1])
    : resolve(catalogDirectory, catalogFiles[0].name);

const sourceRelativePath = relative(root, sourcePath);

const mode = args.includes('--validate')
  ? 'validate'
  : args.includes('--migration')
    ? 'migration'
    : 'seed';

const outputFlag = args.indexOf('--output');

const outputPath =
  outputFlag >= 0
    ? resolve(root, args[outputFlag + 1] ?? '')
    : resolve(root, 'supabase/seed.sql');

const check = args.includes('--check');

const allowedUnits = new Set([
  'milligram',
  'gram',
  'kilogram',
  'milliliter',
  'liter',
  'unit',
  'serving',
]);

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const iconPattern = /^[a-z][a-z0-9-]{1,39}$/;
const colorPattern = /^#[0-9A-F]{6}$/;

const catalog = JSON.parse(await readFile(sourcePath, 'utf8'));

/**
 * Elimina productos duplicados.
 *
 * Un producto se considera duplicado cuando su id o externalId
 * ya apareció anteriormente.
 *
 * Se conserva la primera aparición y se elimina completamente
 * el objeto repetido.
 */
const seenProductIds = new Set();
const seenExternalIds = new Set();
const removedProducts = [];

catalog.products = (catalog.products ?? []).filter((product) => {
  const duplicatedId =
    Boolean(product.id) && seenProductIds.has(product.id);

  const duplicatedExternalId =
    Boolean(product.externalId) &&
    seenExternalIds.has(product.externalId);

  if (duplicatedId || duplicatedExternalId) {
    removedProducts.push({
      name: product.name,
      id: product.id,
      externalId: product.externalId,
      reason: [
        duplicatedId ? `id duplicado: ${product.id}` : null,
        duplicatedExternalId
          ? `externalId duplicado: ${product.externalId}`
          : null,
      ]
        .filter(Boolean)
        .join(', '),
    });

    return false;
  }

  if (product.id) {
    seenProductIds.add(product.id);
  }

  if (product.externalId) {
    seenExternalIds.add(product.externalId);
  }

  return true;
});

if (removedProducts.length > 0) {
  await writeFile(
    sourcePath,
    `${JSON.stringify(catalog, null, 2)}\n`,
    'utf8',
  );

  console.log(
    `Se eliminaron ${removedProducts.length} productos duplicados:`,
  );

  for (const product of removedProducts) {
    console.log(`- ${product.name}: ${product.reason}`);
  }

  console.log(`Catálogo actualizado: ${sourceRelativePath}`);
}

const retiredProductIds = catalog.retiredProductIds ?? [];
const failures = [];

const unique = (items, value, label) => {
  if (items.has(value)) {
    failures.push(`${label} duplicado: ${value}`);
  }

  items.add(value);
};

const positive = (value, label) => {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value <= 0
  ) {
    failures.push(`${label} debe ser positivo`);
  }
};

const uuid = (value, label) => {
  if (!uuidPattern.test(value ?? '')) {
    failures.push(`${label} no es UUID válido: ${value}`);
  }
};

if (
  !catalog.catalogVersion ||
  !catalog.generatedFrom?.name ||
  !catalog.generatedFrom?.license ||
  !catalog.generatedFrom?.url
) {
  failures.push(
    'La versión, fuente, licencia y URL son obligatorias',
  );
}

const nutrientCodes = new Set();

for (const nutrient of catalog.nutrients ?? []) {
  unique(
    nutrientCodes,
    nutrient.code,
    'Código de nutriente',
  );

  if (!nutrient.name || !nutrient.unit) {
    failures.push(`Nutriente incompleto: ${nutrient.code}`);
  }
}

if (!nutrientCodes.has('energyKcal')) {
  failures.push('El catálogo debe declarar energyKcal');
}

const categoryIds = new Set();
const categorySlugs = new Set();

for (const category of catalog.categories ?? []) {
  uuid(category.id, `Categoría ${category.name}`);

  unique(
    categoryIds,
    category.id,
    'UUID de categoría',
  );

  unique(
    categorySlugs,
    category.slug,
    'Slug de categoría',
  );
}

const brandIds = new Set();
const brandNames = new Set();

for (const brand of catalog.brands ?? []) {
  uuid(brand.id, `Marca ${brand.name}`);

  unique(
    brandIds,
    brand.id,
    'UUID de marca',
  );

  unique(
    brandNames,
    brand.name.trim().toLocaleLowerCase('es'),
    'Nombre de marca',
  );
}

const productIds = new Set();
const externalIds = new Set();
const barcodes = new Set();
const servingIds = new Set();

const traceableExternalId =
  /^(?:fdc:\d+|tcac:2018:[a-z0-9._-]+)$/;

const requiredVerifiedNutrients = [
  'energyKcal',
  'protein',
  'carbohydrates',
  'fat',
  'sodium',
];

for (const product of catalog.products ?? []) {
  uuid(product.id, `Producto ${product.name}`);

  unique(
    productIds,
    product.id,
    'UUID de producto',
  );

  unique(
    externalIds,
    product.externalId,
    'Identificador externo',
  );

  if (!product.name?.trim()) {
    failures.push(`Producto sin nombre: ${product.id}`);
  }

  if (!iconPattern.test(product.iconKey ?? '')) {
    failures.push(`Icono inválido en ${product.name}`);
  }

  if (!colorPattern.test(product.colorHex ?? '')) {
    failures.push(`Color inválido en ${product.name}`);
  }

  if (!categoryIds.has(product.categoryId)) {
    failures.push(`Categoría inexistente en ${product.name}`);
  }

  if (
    product.brandId &&
    !brandIds.has(product.brandId)
  ) {
    failures.push(`Marca inexistente en ${product.name}`);
  }

  if (product.barcode) {
    unique(
      barcodes,
      product.barcode,
      'Código de barras',
    );
  }

  if (
    !['verified', 'unverified'].includes(
      product.verificationStatus,
    )
  ) {
    failures.push(
      `Verificación inválida en ${product.name}`,
    );
  }

  if (
    /\b(?:pendiente|fictici[oa]|demo|desarrollo|prueba)\b/i.test(
      product.description ?? '',
    )
  ) {
    failures.push(
      `Descripción provisional o ficticia en ${product.name}`,
    );
  }

  if (
    product.verificationStatus === 'verified' &&
    !traceableExternalId.test(product.externalId ?? '')
  ) {
    failures.push(
      `Fuente externa no trazable en ${product.name}: ${product.externalId}`,
    );
  }

  positive(
    product.reference?.value,
    `Referencia de ${product.name}`,
  );

  if (!allowedUnits.has(product.reference?.unit)) {
    failures.push(
      `Unidad de referencia inválida en ${product.name}`,
    );
  }

  if (
    !product.reference?.sourceUpdatedAt ||
    Number.isNaN(
      Date.parse(product.reference.sourceUpdatedAt),
    )
  ) {
    failures.push(
      `Fecha de fuente inválida en ${product.name}`,
    );
  }

  if (
    product.nutrients?.energyKcal === undefined
  ) {
    failures.push(`Falta energía en ${product.name}`);
  }

  if (
    Object.values(product.nutrients ?? {}).every(
      (amount) => amount === 0,
    )
  ) {
    failures.push(
      `Perfil nutricional completamente en cero en ${product.name}`,
    );
  }

  if (product.verificationStatus === 'verified') {
    for (const code of requiredVerifiedNutrients) {
      if (product.nutrients?.[code] === undefined) {
        failures.push(
          `Falta ${code} en producto verificado ${product.name}`,
        );
      }
    }
  }

  for (const [code, amount] of Object.entries(
    product.nutrients ?? {},
  )) {
    if (!nutrientCodes.has(code)) {
      failures.push(
        `Nutriente ${code} no declarado en ${product.name}`,
      );
    }

    if (
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      failures.push(
        `Cantidad inválida de ${code} en ${product.name}`,
      );
    }
  }

  let defaultCount = 0;
  const labels = new Set();

  for (const serving of product.servings ?? []) {
    uuid(
      serving.id,
      `Porción de ${product.name}`,
    );

    unique(
      servingIds,
      serving.id,
      'UUID de porción',
    );

    unique(
      labels,
      serving.label.trim().toLocaleLowerCase('es'),
      `Etiqueta de porción en ${product.name}`,
    );

    positive(
      serving.value,
      `Porción de ${product.name}`,
    );

    if (!allowedUnits.has(serving.unit)) {
      failures.push(
        `Unidad de porción inválida en ${product.name}`,
      );
    }

    if (serving.isDefault) {
      defaultCount += 1;
    }
  }

  if (defaultCount > 1) {
    failures.push(
      `Más de una porción predeterminada en ${product.name}`,
    );
  }
}

const retiredIds = new Set();

for (const id of retiredProductIds) {
  uuid(id, 'Producto retirado');

  unique(
    retiredIds,
    id,
    'UUID de producto retirado',
  );

  if (productIds.has(id)) {
    failures.push(
      `Producto activo y retirado simultáneamente: ${id}`,
    );
  }
}

if (failures.length) {
  console.error(
    failures
      .map((failure) => `- ${failure}`)
      .join('\n'),
  );

  process.exit(1);
}

console.log(
  `Catálogo ${catalog.catalogVersion} válido (${sourceRelativePath}): ` +
    `${catalog.products.length} productos, ` +
    `${catalog.categories.length} categorías.`,
);

if (mode === 'validate') {
  process.exit(0);
}

const sqlString = (value) =>
  value === null || value === undefined
    ? 'null'
    : `'${String(value).replaceAll("'", "''")}'`;

const sqlBoolean = (value) =>
  value ? 'true' : 'false';

const values = (rows) =>
  rows
    .map((row) => `  (${row.join(', ')})`)
    .join(',\n');

const source = catalog.generatedFrom;

const header =
  `-- GENERATED FILE. DO NOT EDIT MANUALLY.\n` +
  `-- Source: ${sourceRelativePath}\n` +
  `-- Catalog version: ${catalog.catalogVersion}\n` +
  `-- Dataset: ${source.name} (${source.release})\n` +
  `-- Consulted: ${source.consultedAt}; license: ${source.license}\n` +
  `-- ${source.url}\n`;

const sections = [];

sections.push(
  `insert into public.nutrients (code, name, unit) values\n` +
    `${values(
      catalog.nutrients.map((item) => [
        sqlString(item.code),
        sqlString(item.name),
        sqlString(item.unit),
      ]),
    )}\n` +
    `on conflict (code) do update set ` +
    `name = excluded.name, unit = excluded.unit;`,
);

sections.push(
  `insert into public.categories ` +
    `(id, name, slug, icon_key, is_active) values\n` +
    `${values(
      catalog.categories.map((item) => [
        sqlString(item.id),
        sqlString(item.name),
        sqlString(item.slug),
        sqlString(item.iconKey),
        'true',
      ]),
    )}\n` +
    `on conflict (id) do update set ` +
    `name = excluded.name, ` +
    `slug = excluded.slug, ` +
    `icon_key = excluded.icon_key, ` +
    `is_active = true;`,
);

if (catalog.brands.length) {
  sections.push(
    `insert into public.brands ` +
      `(id, name, is_active) values\n` +
      `${values(
        catalog.brands.map((item) => [
          sqlString(item.id),
          sqlString(item.name),
          'true',
        ]),
      )}\n` +
      `on conflict (id) do update set ` +
      `name = excluded.name, ` +
      `is_active = true;`,
  );
}

sections.push(
  `insert into public.products\n` +
    `  (id, source, owner_user_id, name, description, ` +
    `category_id, brand_id, barcode, verification_status, ` +
    `icon_key, color_hex, is_active) values\n` +
    `${values(
      catalog.products.map((item) => [
        sqlString(item.id),
        "'global'",
        'null',
        sqlString(item.name),
        sqlString(item.description),
        sqlString(item.categoryId),
        sqlString(item.brandId),
        sqlString(item.barcode),
        sqlString(item.verificationStatus),
        sqlString(item.iconKey),
        sqlString(item.colorHex),
        'true',
      ]),
    )}\n` +
    `on conflict (id) do update set\n` +
    `  source = 'global', ` +
    `owner_user_id = null, ` +
    `name = excluded.name, ` +
    `description = excluded.description,\n` +
    `  category_id = excluded.category_id, ` +
    `brand_id = excluded.brand_id, ` +
    `barcode = excluded.barcode,\n` +
    `  verification_status = excluded.verification_status, ` +
    `icon_key = excluded.icon_key,\n` +
    `  color_hex = excluded.color_hex, ` +
    `is_active = true;`,
);

sections.push(
  `insert into public.product_nutrition_profiles\n` +
    `  (product_id, reference_value, reference_unit, ` +
    `source_updated_at) values\n` +
    `${values(
      catalog.products.map((item) => [
        sqlString(item.id),
        item.reference.value,
        sqlString(item.reference.unit),
        `${sqlString(
          item.reference.sourceUpdatedAt,
        )}::timestamptz`,
      ]),
    )}\n` +
    `on conflict (product_id) do update set ` +
    `reference_value = excluded.reference_value,\n` +
    `  reference_unit = excluded.reference_unit, ` +
    `source_updated_at = excluded.source_updated_at;`,
);

const nutrientRows = catalog.products.flatMap(
  (product) =>
    Object.entries(product.nutrients).map(
      ([code, amount]) => [
        sqlString(product.id),
        sqlString(code),
        amount,
      ],
    ),
);

sections.push(
  `delete from public.product_nutrients\n` +
    `where product_id in (\n` +
    `${catalog.products
      .map(
        (product) =>
          `  ${sqlString(product.id)}`,
      )
      .join(',\n')}\n` +
    `);`,
);

sections.push(
  `insert into public.product_nutrients ` +
    `(product_id, nutrient_code, amount) values\n` +
    `${values(nutrientRows)}\n` +
    `on conflict (product_id, nutrient_code) ` +
    `do update set amount = excluded.amount;`,
);

const servingRows = catalog.products.flatMap(
  (product) =>
    product.servings.map((serving) => [
      sqlString(serving.id),
      sqlString(product.id),
      sqlString(serving.label),
      serving.value,
      sqlString(serving.unit),
      sqlBoolean(serving.isDefault),
    ]),
);

sections.push(
  `delete from public.product_servings\n` +
    `where product_id in (\n` +
    `${catalog.products
      .map(
        (product) =>
          `  ${sqlString(product.id)}`,
      )
      .join(',\n')}\n` +
    `);`,
);

sections.push(
  `insert into public.product_servings\n` +
    `  (id, product_id, label, equivalent_value, ` +
    `equivalent_unit, is_default) values\n` +
    `${values(servingRows)}\n` +
    `on conflict (id) do update set ` +
    `label = excluded.label, ` +
    `equivalent_value = excluded.equivalent_value,\n` +
    `  equivalent_unit = excluded.equivalent_unit, ` +
    `is_default = excluded.is_default;`,
);

if (retiredProductIds.length) {
  sections.push(
    `update public.products set is_active = false\n` +
      `where source = 'global' and id in (\n` +
      `${retiredProductIds
        .map((id) => `  ${sqlString(id)}`)
        .join(',\n')}\n` +
      `);`,
  );
}

const sql =
  `${header}\n` +
  `begin;\n\n` +
  `${sections.join('\n\n')}\n\n` +
  `commit;\n`;

if (check) {
  let current = '';

  try {
    current = await readFile(outputPath, 'utf8');
  } catch {}

  if (current !== sql) {
    console.error(
      `${relative(root, outputPath)} no está sincronizado con el catálogo.`,
    );

    process.exit(1);
  }

  console.log(
    `${relative(root, outputPath)} está sincronizado.`,
  );

  process.exit(0);
}

if (mode === 'migration' && outputFlag < 0) {
  console.error(
    'Una migración requiere --output <ruta>; ' +
      'no se sobrescribe ninguna migración implícitamente.',
  );

  process.exit(1);
}

await writeFile(outputPath, sql, 'utf8');

console.log(
  `Generado ${relative(root, outputPath)}.`,
);