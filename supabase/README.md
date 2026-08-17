# Supabase: esquema, migraciones y catálogo

Esta carpeta es la fuente reproducible de la infraestructura Supabase de Health App. Contiene configuración local, migraciones acumulativas y datos de seed exclusivamente locales.

El proyecto remoto enlazado es `kfgqezzwmkzzbhtidqgr`.

## Principios obligatorios

1. Las migraciones son inmutables después de aplicarse al remoto.
2. Todo cambio de esquema, RLS, función, permiso o dato global de producción entra en una migración nueva.
3. `seed.sql` sirve para desarrollo local y `db reset`; `db push` no lo despliega por defecto.
4. No se crean usuarios en seeds ni se almacenan correos o contraseñas de prueba.
5. Nunca se usa `service_role` desde Angular ni se versionan secretos.
6. Los datos globales reales deben tener fuente, licencia, fecha de consulta y procedimiento de transformación documentados.
7. Los datos nutricionales desconocidos se guardan como ausencia de fila/valor, nunca como cero inventado.

## Estructura

```text
supabase/
├── catalog/
│   └── catalog.vN.json # fuentes de verdad versionadas del catálogo
├── config.toml         # configuración del stack local
├── migrations/         # historial desplegable y acumulativo
├── seed.sql            # SQL local generado; no editar manualmente
└── README.md           # este contrato operativo
```

Las carpetas `.temp`, `.branches` y metadatos de CLI no son fuentes de verdad y no deben utilizarse para transportar credenciales.

## Requisitos y arranque local

- Node.js 22–24.
- Docker iniciado y accesible por el usuario actual.
- Dependencias instaladas con `npm ci`.
- Supabase CLI incluida como dependencia del proyecto.

```bash
npx supabase start
npx supabase status
```

Servicios habituales:

- API: `http://127.0.0.1:54321`.
- PostgreSQL: `127.0.0.1:54322`.
- Studio: `http://127.0.0.1:54323`.
- Inbucket/correo local: la URL indicada por `supabase status`.

## Migraciones existentes

| Migración | Responsabilidad |
| --- | --- |
| `20260718170500_create_catalog_schema.sql` | Catálogo, nutrientes, productos, perfiles nutricionales y porciones. |
| `20260718170501_configure_catalog_rls.sql` | RLS y permisos del catálogo. |
| `20260718170502_configure_product_storage.sql` | Storage de imágenes y políticas. |
| `20260718174504_create_user_profile_and_preferences.sql` | Perfil, preferencias y onboarding. |
| `20260718190000_prepare_custom_products_management.sql` | Administración de productos privados. |
| `20260718193000_add_unified_product_search.sql` | Búsqueda unificada y filtros. |
| `20260718203000_create_food_diary.sql` | Diario, snapshots y operaciones asociadas. |
| `20260719003000_create_versioned_nutrition_goals.sql` | Objetivos versionados por vigencia. |
| `20260719010000_add_nutrition_history_analytics.sql` | Consultas analíticas e historial. |
| `20260719020000_add_favorites_recents_and_account_tools.sql` | Favoritos, recientes y herramientas de cuenta. |
| `20260719030000_add_custom_meal_sections.sql` | Momentos de comida personalizados. |
| `20260719031000_add_diary_product_detail_rpc.sql` | Lectura segura de producto para el diario. |
| `20260719032000_load_verified_catalog_v1.sql` | Primera carga nutricional trazable. |
| `20260719131118_load_verified_catalog_v2.sql` | Catálogo colombiano curado de 55 productos. |
| `20260719170000_add_product_visual_fallbacks.sql` | Icono Lucide y color de respaldo por producto. |
| `20260719170100_load_verified_catalog_v3.sql` | Amplía v2, sin descartarlo, hasta 105 productos. |
| `20260719170200_add_custom_product_visual_selector.sql` | Permite guardar icono y color en productos personales. |

No edites estos archivos si figuran como aplicados en `supabase migration list`. Crea una migración correctiva.

## Catálogo real y fuente de verdad

`catalog/catalog.vN.json` contiene los metadatos de fuente y licencia, nutrientes, categorías, marcas, productos, perfiles nutricionales y porciones. El archivo con el mayor número `N` es la fuente activa seleccionada automáticamente. `seed.sql` y las migraciones de datos son artefactos generados por `scripts/generate-catalog-sql.mjs`.

La versión 3 activa conserva los 55 productos de v2 y agrega 50 referencias, para un total de 105. Usa una selección curada de USDA FoodData Central orientada a alimentos conocidos o disponibles en Colombia, publicada bajo CC0 1.0. Cada producto conserva su FDC ID y los siete nutrientes soportados por 100 g. Los nombres se traducen al español; no se inventan nutrientes ausentes.

Cada producto declara `iconKey` y `colorHex`. La app muestra primero la imagen, si existe, y usa el icono Lucide con su color como respaldo. Ionicons continúa reservado para acciones y navegación de la interfaz.

Los destinos siguen separados:

- **Local:** `seed.sql` reconstruye el catálogo completo declarado en el JSON.
- **Remoto/producción:** cada versión aprobada produce una migración nueva, acumulativa e inmutable.

No hagas que una migración lea JSON en tiempo de despliegue: PostgreSQL remoto no tiene acceso a los archivos del repositorio. El generador convierte previamente el mismo JSON en SQL determinista para ambos destinos.

## Comandos del catálogo

### Liberación automatizada de la versión más reciente

Para detectar el `catalog.vN.json` más reciente, comprobar que conserva la versión anterior, regenerar y verificar el seed/migración, reconstruir Supabase local, ejecutar lint/build y terminar con un dry-run remoto:

```bash
npm run catalog:release
```

El comando nunca sobrescribe silenciosamente una migración existente. Si ya existe `load_verified_catalog_vN.sql`, exige que sea idéntica al catálogo; si difiere, se detiene. La reconstrucción afecta únicamente Supabase local.

Después de revisar el archivo generado, ejecutar el mismo flujo y publicar explícitamente en el proyecto remoto enlazado:

```bash
npm run catalog:release:push
```

Para omitir la reconstrucción local, por ejemplo cuando ya se verificó en CI, puede usarse `npm run catalog:release -- --skip-local`. No se recomienda usar esa opción como validación principal.

Reconstruir `catalog.v2.json` desde la selección colombiana y el snapshot oficial USDA versionado:

```bash
npm run catalog:build:v2
```

Reconstruir la versión activa sin perder los productos anteriores:

```bash
npm run catalog:build:v2
npm run catalog:build:v3
npm run catalog:validate
npm run catalog:seed
```

Los archivos `catalog/sources/colombia-usda-v3.mapping.json` y `catalog/sources/colombia-usda-v3.source.json` contienen, respectivamente, la selección curada de los 50 productos adicionales y su evidencia USDA versionada. `catalog.v3.json` se construye tomando `catalog.v2.json` como base, por lo que es acumulativo.

Los archivos `catalog/sources/colombia-usda-v2.mapping.json` y `catalog/sources/colombia-usda-v2.source.json` separan la curaduría en español de la evidencia nutricional original. Para añadir un alimento se debe seleccionar un FDC ID inequívoco, actualizar ambos archivos desde la descarga oficial y conservar únicamente referencias que informen los siete nutrientes soportados.

Validar el JSON sin escribir archivos:

```bash
npm run catalog:validate
```

El comando anterior selecciona automáticamente el archivo `catalog.vN.json` más reciente. La salida siempre muestra la ruta elegida. Para validar o regenerar deliberadamente una versión anterior:

```bash
npm run catalog:validate -- --catalog supabase/catalog/catalog.v1.json
npm run catalog:seed -- --catalog supabase/catalog/catalog.v1.json
```

Regenerar el seed local:

```bash
npm run catalog:seed
```

Comprobar en CI que el seed versionado corresponde al JSON:

```bash
npm run catalog:seed:check
```

Crear una migración para una versión nueva del catálogo:

```bash
npx supabase migration new load_verified_catalog_vN
npm run catalog:migration -- --output supabase/migrations/<archivo-creado>.sql
```

Sustituye `<archivo-creado>` por el nombre exacto creado por Supabase. El generador exige `--output` y nunca elige ni sobrescribe una migración implícitamente. Revisa el diff antes de aplicarla.

El validador rechaza UUID y referencias inválidas, identificadores externos, códigos de barras y nombres duplicados, categorías o marcas inexistentes, unidades no soportadas, nutrientes negativos, energía ausente y más de una porción predeterminada. También impide estados distintos de `verified`/`unverified`, descripciones provisionales, perfiles completamente en cero y productos verificados sin una referencia trazable `fdc:<id>` o `tcac:2018:<id>` ni los nutrientes mínimos respaldados.

## Imágenes e iconos de productos personales

Un producto personal puede guardar simultáneamente una fotografía y su respaldo visual. El bucket privado `product-images` acepta hasta 5 MB con MIME `image/jpeg`, `image/png` o `image/webp`; `image/jpeg` cubre archivos `.jpg` y `.jpeg`. La app nunca hace pública la ruta: resuelve una URL firmada temporal.

El formulario permite elegir uno de los iconos alimentarios Lucide y un color hexadecimal con previsualización. La función `set_custom_product_visual` sólo modifica productos activos del usuario autenticado. Si hay fotografía se muestra primero; si falta o no carga, se muestra el icono y color guardados.

## Cómo se aplica el seed local

Reconstrucción completa:

```bash
npm run supabase:reset
```

Equivale a aplicar todas las migraciones sobre una base local limpia y ejecutar después `supabase/seed.sql`.

Advertencias:

- Elimina la base local y todos los usuarios locales de Supabase Auth.
- Invalida sesiones del navegador asociadas a esas identidades.
- No afecta el proyecto remoto cuando se usa sin `--linked`.
- Debe ejecutarse antes de crear el usuario de validación manual, no repetidamente durante una sesión de pruebas.

Aplicar solamente migraciones locales pendientes, conservando usuarios:

```bash
npx supabase migration up --local
```

`migration up` no vuelve a ejecutar automáticamente `seed.sql`. Si cambió el seed y necesitas probarlo desde cero, usa `db reset` de forma deliberada.

Nunca ejecutes:

```text
supabase db reset --linked
supabase db push --include-seed
```

El primer comando puede destruir el entorno remoto y el segundo mezcla datos locales con producción.

## Contrato para ampliar el catálogo real

El agente responsable de datos debe entregar, como mínimo:

1. Documento de fuente y licencia del dataset.
2. Fecha o versión del origen.
3. Mapeo de campos de origen hacia el modelo Health App.
4. Normalización de unidades y cantidades de referencia.
5. Reglas de deduplicación de marcas y productos.
6. Script o proceso reproducible de transformación.
7. JSON canónico y `seed.sql` generado actualizados.
8. Migración nueva de datos globales para producción.
9. Consultas de validación y conteos esperados.
10. Evidencia de lint, reset local y dry-run remoto.

### Calidad mínima de cada producto

- Nombre humano, sin sufijos “demo”, “prueba” o “desarrollo”.
- Categoría válida y estable.
- Marca sólo cuando esté respaldada por la fuente.
- `source = 'global'` para catálogo administrado.
- `verification_status` coherente con el nivel real de revisión.
- Cantidad de referencia mayor que cero.
- Unidad compatible: `gram`, `milligram`, `kilogram`, `milliliter`, `liter`, `unit` o `serving` según el dominio.
- Energía y nutrientes no negativos.
- Porciones con equivalencia positiva y etiqueta comprensible.
- Una sola porción predeterminada por producto, si existe.
- Código de barras sólo si es válido, verificable y único según la restricción vigente.
- Descripción e imagen sólo si su licencia permite uso y redistribución.

### Nutrientes soportados

| Código | Nombre | Unidad |
| --- | --- | --- |
| `energyKcal` | Energía | kilocaloría |
| `protein` | Proteína | gramo |
| `carbohydrates` | Carbohidratos | gramo |
| `fat` | Grasas | gramo |
| `fiber` | Fibra | gramo |
| `sugar` | Azúcar | gramo |
| `sodium` | Sodio | miligramo |

No conviertas “no informado” en `0`. Una fila ausente permite que la aplicación muestre cobertura parcial; un cero declara que la fuente confirmó ausencia del nutriente.

## Diseño de las migraciones de datos reales

Para cada nueva versión, cambia `catalogVersion`, actualiza la procedencia y crea un archivo nuevo:

```bash
npx supabase migration new load_verified_catalog_v1
```

El SQL generado:

- Ejecutarse dentro de una transacción cuando sea viable.
- Conserva los UUID estables declarados en JSON para que local y remoto se refieran al mismo producto.
- Insertar primero nutrientes/categorías/marcas, después productos, perfiles, nutrientes y porciones.
- Usar `insert ... on conflict ... do update` sólo con una clave natural o UUID estable bien definido.
- No borrar productos usados por snapshots históricos.
- Desactivar (`is_active = false`) registros retirados cuando el esquema lo permita.
- Nunca usa `truncate` ni depende de `auth.users`. Reemplaza nutrientes y porciones únicamente para la lista explícita de productos globales administrados, para que un dato eliminado del JSON no sobreviva accidentalmente en la base.
- Incluir comentarios sobre fuente y versión del dataset.

Patrón conceptual:

```sql
begin;

-- Fuente: <nombre, versión, fecha, licencia>
insert into public.categories (...) values (...)
on conflict (...) do update set ...;

insert into public.products (...) values (...)
on conflict (id) do update set ...;

insert into public.product_nutrition_profiles (...) values (...)
on conflict (product_id) do update set ...;

-- Repetir nutrientes y porciones con claves estables.

commit;
```

El SQL definitivo debe ajustarse a constraints reales inspeccionadas en las migraciones; este fragmento no debe copiarse sin revisar columnas y conflictos disponibles.

## Estrategia de `seed.sql`

`seed.sql` se regenera desde el JSON y utiliza los mismos UUID y filas que producción. No contiene usuarios, perfiles personales, favoritos, diarios ni objetivos, y no inserta directamente en `auth.users`. Si se necesita más volumen para probar paginación, deben añadirse alimentos reales al JSON; no se generan productos artificiales.

Si el dataset es muy grande, no conviene mantener miles de sentencias manuales. El agente puede generar SQL reproducible desde un archivo fuente versionable cuya licencia lo permita, pero el resultado desplegable debe ser revisable y el procedimiento debe quedar documentado.

## Flujo de trabajo para cambios

### 1. Sincronizar estado

```bash
npx supabase migration list
npx supabase db diff --local
```

No continúes si el historial local y remoto muestra divergencias sin entender su causa.

### 2. Crear migración

```bash
npx supabase migration new nombre_descriptivo
```

Usa nombres en inglés, minúsculas y separados por guion bajo. No cambies manualmente el timestamp una vez compartido.

### 3. Reconstruir y validar local

```bash
npm run catalog:validate
npm run catalog:seed:check
npm run supabase:reset
npm run supabase:lint
npm run supabase:types
npm run build
```

Después del reset crea un usuario nuevo para validación manual; el anterior fue eliminado.

### 4. Revisar consultas de control

Ejemplos:

```sql
select count(*) from public.products where source = 'global' and is_active;
select count(*) from public.product_nutrition_profiles;
select nutrient_code, count(*) from public.product_nutrients group by nutrient_code order by nutrient_code;
select product_id, count(*) from public.product_servings group by product_id having count(*) > 10;
select p.id, p.name from public.products p
left join public.product_nutrition_profiles n on n.product_id = p.id
where p.source = 'global' and p.is_active and n.product_id is null;
```

También deben comprobarse negativos, referencias iguales a cero, duplicados, productos sin categoría y más de una porción predeterminada.

### 5. Revisar despliegue remoto

```bash
npm run supabase:push:dry
```

Lee el plan completo. Confirma que sólo aparecen migraciones nuevas y que ninguna operación destruye datos de usuario.

### 6. Desplegar

```bash
npm run supabase:push
```

El push modifica el proyecto enlazado y debe hacerse sólo con autorización. Después compara `migration list`, conteos y una búsqueda real desde la app.

## Tipos TypeScript

Tras cualquier cambio de esquema:

```bash
npm run supabase:types
```

Esto actualiza `src/app/data/supabase/types/database.types.ts` desde el esquema local. Revisa el diff; no edites ese archivo a mano.

Una migración que sólo modifica filas y no cambia tipos no requiere diferencias en el archivo generado.

## RLS, funciones y permisos

- Tablas globales activas pueden ser legibles por usuarios autenticados según las políticas existentes.
- Productos personales, perfiles, diario, objetivos, favoritos, recientes y secciones deben filtrar por `auth.uid()`.
- Funciones `security definer` deben fijar `search_path`, validar el usuario y concederse al rol mínimo necesario.
- No se concede escritura directa sobre el catálogo global a `authenticated` salvo decisión explícita.
- Storage personal debe usar rutas separadas por identificador de usuario.

Valida RLS manualmente con al menos dos usuarios: ninguno debe leer, modificar o eliminar recursos privados del otro.

## Local, remoto y Android

- Navegador local: puede acceder a `http://127.0.0.1:54321`.
- Emulador Android: `127.0.0.1` apunta al emulador, no al computador. Usa el proyecto remoto o una dirección de red alcanzable.
- Producción: `src/environments/environment.prod.ts` contiene URL y publishable key.
- La publishable key es pública; `service_role`, secret keys y contraseña de Postgres son exclusivamente backend/operación.

## Autenticación remota necesaria

En Supabase Dashboard:

- Authentication → Providers → Email habilitado.
- Signups habilitados.
- Confirmación de correo según política del producto.
- Redirect permitido: `com.atomix.healthapp://auth/callback`.
- Redirect web local: `http://localhost:8100/auth/callback`.
- SMTP propio antes de producción.

`supabase/config.toml` configura el stack local; editarlo no garantiza que el Dashboard remoto cambie automáticamente.

## Seguridad y acciones prohibidas

No versionar ni imprimir en documentación:

- `service_role` o `sb_secret_*`.
- Token personal de Supabase CLI.
- Password de base de datos o connection string con credenciales.
- Keystores, contraseñas de firma o archivos `.env` reales.
- Correos, contraseñas, diarios o datos de salud de personas.

No ejecutar sobre el remoto sin autorización:

- Resets.
- Truncados.
- Eliminaciones masivas.
- Seeds locales.
- Reescritura o reparación forzada del historial de migraciones.

## Criterios de aceptación para el próximo agente de datos

El trabajo se considera listo cuando:

- No quedan productos “demo”, “ejemplo”, “basura” o generados artificialmente en el catálogo destinado al usuario.
- Cada dato real tiene fuente/licencia documentada.
- El reset local termina correctamente y carga una muestra útil.
- La migración productiva es nueva, acumulativa y no destruye datos privados.
- `supabase db lint --local --fail-on error` pasa.
- Los tipos se regeneran cuando corresponde.
- El dry-run remoto contiene únicamente cambios esperados.
- Búsqueda, detalle, porciones y agregado al diario funcionan con productos reales.
- Se validan cobertura parcial, unidades y snapshots.
- No se ejecutan unitarias hasta autorización del responsable del proyecto.
