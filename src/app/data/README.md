# Data

`data` implementa los contratos de `core` mediante Supabase. Puede depender del dominio y de Angular para composición, pero nunca de `presentation`.

- `client` crea un `SupabaseClient<Database>` central, no un singleton mutable.
- `datasources` ejecutan consultas y retornan filas/DTO de persistencia.
- `dto` nombra tipos derivados de `database.types.ts`.
- `mappers` reconstruyen value objects y uniones del dominio; datos inconsistentes producen `DataMappingError`.
- `repositories` adaptan datasources a las interfaces de `core`.
- `providers` contiene el composition root standalone y sus InjectionTokens.

DTO, filas, query builders y errores PostgREST no deben salir de esta capa. Presentación no puede importar `data` ni `@supabase/*`.

La creación custom usa `create_custom_product`, una función transaccional que obtiene el propietario de `auth.uid()`. El contrato actual de dominio expone `brand` como nombre y no conserva `brandId`; por eso una actualización mantiene la marca persistida. La actualización actual modifica metadatos del producto; el reemplazo transaccional del perfil y sus colecciones queda pendiente antes de habilitar edición en UI.
