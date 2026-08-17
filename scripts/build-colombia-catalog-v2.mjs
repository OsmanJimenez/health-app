import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
const base = await readJson('supabase/catalog/catalog.v1.json');
const mapping = await readJson('supabase/catalog/sources/colombia-usda-v2.mapping.json');
const snapshot = await readJson('supabase/catalog/sources/colombia-usda-v2.source.json');
const sourceById = new Map(snapshot.foods.map((food) => [food.fdcId, food]));
const nutrientCodes = base.nutrients.map((nutrient) => nutrient.code);
const eligibleBaseProducts = base.products.filter((product) =>
  nutrientCodes.every((code) => product.nutrients[code] !== undefined),
);

const stableUuid = (namespace, value) => {
  const hex = createHash('sha256').update(`${namespace}:${value}`).digest('hex').slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`;
};

const importedProducts = mapping.map((entry) => {
  const source = sourceById.get(entry.fdcId);
  if (!source) throw new Error(`Falta FDC ${entry.fdcId} en el snapshot oficial`);
  const missing = nutrientCodes.filter((code) => source.nutrients[code] === undefined);
  if (missing.length) throw new Error(`FDC ${entry.fdcId} no informa: ${missing.join(', ')}`);
  const productId = stableUuid('health-app:product:fdc', entry.fdcId);
  return {
    id: productId,
    externalId: `fdc:${entry.fdcId}`,
    name: entry.name,
    description: `${entry.name}. Fuente USDA FoodData Central, FDC ${entry.fdcId}: ${source.description}.`,
    categoryId: entry.categoryId,
    verificationStatus: 'verified',
    reference: {
      value: 100,
      unit: 'gram',
      sourceUpdatedAt: '2019-04-01T00:00:00Z',
    },
    nutrients: Object.fromEntries(nutrientCodes.map((code) => [code, source.nutrients[code]])),
    servings: [
      {
        id: stableUuid('health-app:serving:fdc', entry.fdcId),
        label: '100 g',
        value: 100,
        unit: 'gram',
        isDefault: true,
      },
    ],
  };
});

const externalIds = new Set(eligibleBaseProducts.map((product) => product.externalId));
for (const product of importedProducts) {
  if (externalIds.has(product.externalId)) throw new Error(`FDC duplicado: ${product.externalId}`);
  externalIds.add(product.externalId);
}

const catalog = {
  ...base,
  catalogVersion: '2.0.0',
  generatedFrom: {
    name: 'USDA FoodData Central; selección priorizada para Colombia',
    release: 'Foundation Foods / SR Legacy 2018',
    consultedAt: '2026-07-19',
    license: 'CC0 1.0 Universal',
    url: 'https://fdc.nal.usda.gov/',
    notes:
      'Selección de alimentos consumidos habitualmente en Colombia. Cada producto conserva el FDC ID y los siete nutrientes soportados, informados por USDA por 100 g. Los nombres se tradujeron al español.',
  },
  products: [...eligibleBaseProducts, ...importedProducts],
  retiredProductIds: [
    ...new Set([
      ...base.retiredProductIds,
      ...base.products
        .filter((product) => !eligibleBaseProducts.some((eligible) => eligible.id === product.id))
        .map((product) => product.id),
    ]),
  ],
};

await writeFile(
  resolve(root, 'supabase/catalog/catalog.v2.json'),
  `${JSON.stringify(catalog, null, 2)}\n`,
  'utf8',
);
console.log(`Generado catalog.v2.json con ${catalog.products.length} productos verificados.`);
