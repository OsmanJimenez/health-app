import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
const base = await readJson('supabase/catalog/catalog.v2.json');
const mapping = await readJson('supabase/catalog/sources/colombia-usda-v3.mapping.json');
const snapshot = await readJson('supabase/catalog/sources/colombia-usda-v3.source.json');
const sourceById = new Map(snapshot.foods.map((food) => [food.fdcId, food]));
const categoryByPosition = new Map(base.categories.map((category, index) => [index + 1, category.id]));
const nutrientCodes = base.nutrients.map((nutrient) => nutrient.code);
const stableUuid = (namespace, value) => {
  const hex = createHash('sha256').update(`${namespace}:${value}`).digest('hex').slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`;
};
const iconFor = (name) => {
  const value = name.toLocaleLowerCase('es');
  const rules = [
    ['banana', /banano|plátano/], ['apple', /manzana/], ['grape', /uva/],
    ['citrus', /naranja|mandarina|limón|lima|toronja/], ['cherry', /fresa|arándano|frambuesa|granada|granadilla|mora|cereza/],
    ['carrot', /zanahoria|rábano|nabo|batata|yuca|papa/], ['broccoli', /brócoli|coliflor|espárrago/],
    ['bean', /frijol|lenteja|garbanzo|arveja|habichuela/], ['salad', /lechuga|espinaca|acelga|repollo|berza/],
    ['vegan', /tomate|cebolla|pepino|calabacín|berenjena|ahuyama|aguacate|coco|higo|kiwi|piña|mango|papaya/],
    ['drumstick', /pollo|pavo/], ['ham', /cerdo|jamón/], ['beef', /res|hígado/], ['fish', /pescado|atún|sardina|trucha|bacalao|salmón/],
    ['egg', /huevo/], ['milk', /leche|yogur|queso/], ['nut', /almendra|maní|nuez|semilla/],
    ['popcorn', /totopo|palomita/], ['candy', /azúcar|miel|cacao/], ['cup-soda', /jugo|bebida/],
    ['croissant', /pan|arepa|tortilla/], ['wheat', /arroz|avena|cebada|cuscús|pasta|harina|maíz|quinua/], ['cooking-pot', /aceite/],
  ];
  return rules.find(([, pattern]) => pattern.test(value))?.[0] ?? 'utensils';
};
const palette = ['#2E7D32','#558B2F','#00897B','#0277BD','#3949AB','#6A1B9A','#AD1457','#C62828','#EF6C00','#9E6B3A','#5D4037','#546E7A'];
const decorate = (product, index) => ({ ...product, iconKey: iconFor(product.name), colorHex: product.colorHex ?? palette[index % palette.length] });
const imported = mapping.map(([fdcId, name, categoryPosition, , colorHex]) => {
  const source = sourceById.get(fdcId);
  if (!source) throw new Error(`Falta FDC ${fdcId} en el snapshot oficial`);
  const missing = nutrientCodes.filter((code) => source.nutrients[code] === undefined);
  if (missing.length) throw new Error(`FDC ${fdcId} no informa: ${missing.join(', ')}`);
  const categoryId = categoryByPosition.get(categoryPosition);
  if (!categoryId) throw new Error(`Categoría ${categoryPosition} inexistente para FDC ${fdcId}`);
  return {
    id: stableUuid('health-app:product:fdc', fdcId), externalId: `fdc:${fdcId}`, name,
    description: `${name}. Fuente USDA FoodData Central, FDC ${fdcId}: ${source.description}.`, categoryId,
    verificationStatus: 'verified', iconKey: iconFor(name), colorHex: colorHex.toUpperCase(),
    reference: { value: 100, unit: 'gram', sourceUpdatedAt: '2019-04-01T00:00:00Z' },
    nutrients: Object.fromEntries(nutrientCodes.map((code) => [code, source.nutrients[code]])),
    servings: [{ id: stableUuid('health-app:serving:fdc', fdcId), label: '100 g', value: 100, unit: 'gram', isDefault: true }],
  };
});
const ids = new Set(base.products.map((product) => product.externalId));
for (const product of imported) { if (ids.has(product.externalId)) throw new Error(`Producto duplicado: ${product.externalId}`); ids.add(product.externalId); }
const catalog = {
  ...base, catalogVersion: '3.0.0',
  generatedFrom: { ...base.generatedFrom, notes: `${base.generatedFrom.notes} Versión 3: conserva los 55 productos de v2, agrega 50 referencias SR Legacy y asigna iconos Lucide y colores de respaldo.` },
  products: [...base.products.map(decorate), ...imported],
};
await writeFile(resolve(root, 'supabase/catalog/catalog.v3.json'), `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
console.log(`Generado catalog.v3.json con ${catalog.products.length} productos verificados (55 previos + 50 nuevos).`);
