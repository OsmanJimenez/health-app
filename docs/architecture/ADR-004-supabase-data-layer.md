# ADR-004: Supabase y capa de datos

## Estado

Aceptado — 2026-07-18.

## Decisión

Supabase será el backend gratuito inicial y PostgreSQL el modelo relacional. `supabase/migrations` es la única fuente de verdad. Productos globales y personalizados comparten tabla y usan `source` como discriminante; RLS aplica autorización por usuario y el bucket privado conserva imágenes por ruta.

La CLI y SDK se instalan localmente. Los tipos se generan desde PostgreSQL y parametrizan el cliente. Datasources conocen Supabase, mappers reconstruyen el dominio y repositorios concretos implementan sus contratos. `app.config.ts` actúa como composition root standalone.

La creación custom usa una función SQL transaccional `security invoker`; deriva el propietario de `auth.uid()` y no acepta un dueño enviado por el cliente.

## Consecuencias

`core` y presentación permanecen reemplazables e independientes del proveedor. El plan gratuito puede pausar el proyecto, limitar recursos o cambiar cuotas; migraciones, contratos y mappers reducen el coste de migrar. RLS es la barrera de autorización y los filtros cliente son solo defensa adicional.
