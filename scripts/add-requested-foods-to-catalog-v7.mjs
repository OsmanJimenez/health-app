import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const catalogPath = resolve(root, 'supabase/catalog/catalog.v7.json');
const additionsPath = resolve(root, 'supabase/catalog/sources/colombia-v7-requested-foods.json');
const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
const additions = JSON.parse(await readFile(additionsPath, 'utf8'));
const categoryId = catalog.categories.find((category) => category.slug === 'comidas-preparadas')?.id;
if (!categoryId) throw new Error('No existe la categoría comidas-preparadas.');

const stableUuid = (namespace, value) => {
  const hex = createHash('sha256').update(`${namespace}:${value}`).digest('hex').slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`;
};
const additionExternalIds = new Set(additions.map((item) => item.externalId));
if (additionExternalIds.size !== additions.length) throw new Error('La fuente v7 contiene externalId duplicados.');
const retained = catalog.products.filter((product) => !additionExternalIds.has(product.externalId));
const products = additions.map((item) => ({
  id: stableUuid('health-app:product:v7', item.externalId),
  externalId: item.externalId,
  name: item.name,
  description: item.description,
  categoryId,
  verificationStatus: item.verificationStatus,
  reference: { value: 100, unit: 'gram', sourceUpdatedAt: '2026-07-20T00:00:00Z' },
  nutrients: item.nutrients,
  servings: [{
    id: stableUuid('health-app:serving:v7', item.externalId),
    label: item.serving.label,
    value: item.serving.value,
    unit: 'gram',
    isDefault: true,
  }],
  iconKey: item.iconKey,
  colorHex: item.colorHex,
}));
catalog.products = [...retained, ...products];
catalog.generatedFrom.notes = `${catalog.generatedFrom.notes ?? ''} v7 agrega sopas, pastelitos y salchichón solicitados, con referencias USDA o etiqueta explícita.`.trim();
await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
console.log(`catalog.v7.json actualizado: ${retained.length} existentes + ${products.length} adiciones = ${catalog.products.length}.`);
