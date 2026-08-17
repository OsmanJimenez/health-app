import { spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const catalogDirectory = resolve(root, 'supabase/catalog');
const migrationDirectory = resolve(root, 'supabase/migrations');
const push = process.argv.includes('--push');
const skipLocal = process.argv.includes('--skip-local');

const run = (command, args) => {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};

const catalogs = (await readdir(catalogDirectory))
  .map((name) => ({ name, match: /^catalog\.v(\d+)\.json$/.exec(name) }))
  .filter((entry) => entry.match)
  .sort((left, right) => Number(left.match[1]) - Number(right.match[1]));

if (catalogs.length < 2) {
  throw new Error('Se requieren al menos dos versiones para comprobar que el catálogo sea acumulativo.');
}

const latestEntry = catalogs.at(-1);
const previousEntry = catalogs.at(-2);
const latestVersion = Number(latestEntry.match[1]);
const latestPath = `supabase/catalog/${latestEntry.name}`;
const previous = JSON.parse(await readFile(resolve(catalogDirectory, previousEntry.name), 'utf8'));
const latest = JSON.parse(await readFile(resolve(catalogDirectory, latestEntry.name), 'utf8'));

if (Number.parseInt(latest.catalogVersion, 10) !== latestVersion) {
  throw new Error(`${latestEntry.name} declara catalogVersion ${latest.catalogVersion}; se esperaba v${latestVersion}.`);
}

const latestIds = new Set(latest.products.map((product) => product.id));
const retiredIds = new Set(latest.retiredProductIds ?? []);
const missing = previous.products.filter((product) => !latestIds.has(product.id));
const missingWithoutRetirement = missing.filter((product) => !retiredIds.has(product.id));
if (missingWithoutRetirement.length) {
  throw new Error(
    `v${latestVersion} omite ${missingWithoutRetirement.length} productos de v${latestVersion - 1} sin retirarlos: ` +
      missingWithoutRetirement.map((product) => `${product.name} (${product.id})`).join(', '),
  );
}

console.log(
  `Catálogo detectado: ${latestPath}. ${latest.products.length} productos; ` +
    `${missing.length} retiros explícitos respecto a ${previousEntry.name}.`,
);

const generator = 'scripts/generate-catalog-sql.mjs';
run('node', [generator, '--catalog', latestPath, '--validate']);
run('node', [generator, '--catalog', latestPath]);
run('node', [generator, '--catalog', latestPath, '--check']);

const migrationPattern = new RegExp(`^\\d+_load_verified_catalog_v${latestVersion}\\.sql$`);
let migrationName = (await readdir(migrationDirectory)).find((name) => migrationPattern.test(name));
if (migrationName) {
  console.log(`\nMigración existente detectada: ${migrationName}. Se comprobará sin sobrescribirla.`);
  run('node', [
    generator,
    '--catalog', latestPath,
    '--migration',
    '--check',
    '--output', `supabase/migrations/${migrationName}`,
  ]);
} else {
  const before = new Set(await readdir(migrationDirectory));
  run('npx', ['supabase', 'migration', 'new', `load_verified_catalog_v${latestVersion}`]);
  migrationName = (await readdir(migrationDirectory)).find(
    (name) => !before.has(name) && migrationPattern.test(name),
  );
  if (!migrationName) throw new Error('Supabase no creó la migración esperada.');
  run('node', [
    generator,
    '--catalog', latestPath,
    '--migration',
    '--output', `supabase/migrations/${migrationName}`,
  ]);
}

if (!skipLocal) {
  console.log('\nLa siguiente validación reconstruye únicamente Supabase local.');
  run('npm', ['run', 'supabase:reset']);
  run('npm', ['run', 'supabase:lint']);
  run('npm', ['run', 'supabase:types']);
}
run('npm', ['run', 'lint']);
run('npm', ['run', 'build']);
run('npm', ['run', 'supabase:push:dry']);

if (push) {
  console.log(`\nPublicando catalog.v${latestVersion} en el proyecto Supabase enlazado...`);
  run('npm', ['run', 'supabase:push']);
  run('npm', ['run', 'supabase:push:dry']);
} else {
  console.log(
    `\nPreparación terminada. Revisa ${migrationName}. ` +
      'Para publicar explícitamente ejecuta: npm run catalog:release:push',
  );
}
