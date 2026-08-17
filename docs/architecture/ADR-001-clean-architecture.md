# ADR-001 — Clean Architecture con tres capas

**Estado:** Aceptado  
**Fecha:** 2025-07

---

## Contexto

Health App es una aplicación móvil de seguimiento nutricional construida con Ionic y Angular. Necesitamos una arquitectura que permita:

- Escalar el dominio sin acoplarlo a frameworks.
- Cambiar implementaciones de infraestructura sin afectar la lógica de negocio.
- Mantener pruebas unitarias del dominio sin dependencias externas.
- Incorporar nuevos colaboradores con reglas claras y automatizadas.

---

## Decisión

Adoptamos **Clean Architecture** organizada en tres capas:

### `core` — Dominio puro

Contiene entidades, value objects, contratos de repositorios, casos de uso y errores de dominio.

**No puede depender de:** Angular, Ionic, Capacitor, Supabase, `data`, `presentation`.

### `data` — Infraestructura

Contiene DTOs, mappers, datasources, implementaciones de repositorios e integraciones externas.

**Puede depender de:** `core`.  
**No puede depender de:** `presentation`.

### `presentation` — Interfaz de usuario

Contiene páginas, componentes, formularios, stores, ViewModels y rutas.

**Puede depender de:** `core`.  
**No puede depender directamente de:** `data`, Supabase.

### Composition root

`app.config.ts` es el único punto autorizado para registrar implementaciones concretas y providers. Es el único lugar que puede conocer todas las capas simultáneamente para realizar inyección de dependencias.

---

## Angular standalone (sin NgModules)

Usamos `bootstrapApplication` con `ApplicationConfig` y componentes standalone. Los módulos Angular (`NgModule`) no se utilizan porque:

- Añaden indirección sin beneficio en aplicaciones modernas.
- Los componentes standalone son más explícitos en sus dependencias.
- El tree-shaking es más efectivo.
- La carga diferida con `loadComponent` / `loadChildren` es más directa.
- Es la dirección oficial del equipo de Angular desde v17.

---

## Dirección de dependencias

```
presentation → core ← data
```

`core` no conoce a nadie. `data` y `presentation` conocen a `core`. Nadie cruza en dirección contraria.

---

## Consecuencias positivas

- El dominio es testeable sin Angular, Ionic ni Capacitor.
- Las implementaciones de infraestructura son intercambiables.
- Las reglas de dependencia están automatizadas con ESLint (`import/no-restricted-paths`).
- La estructura es predecible para nuevos colaboradores.

---

## Restricciones introducidas

- `presentation` no puede importar directamente de `data`. Debe recibir implementaciones vía inyección de dependencias desde `app.config.ts`.
- `core` no puede importar nada de Angular ni de frameworks externos.
- Las violaciones de capas son errores de lint, no advertencias.
