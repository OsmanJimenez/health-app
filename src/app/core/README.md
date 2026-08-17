# Core

`core` contiene el dominio y la aplicación de Health App en TypeScript puro. No conoce Angular, Ionic, Capacitor, Supabase, navegador, persistencia, `data` ni `presentation`.

## Contextos

- `user`: identificadores de usuario y de entidades.
- `catalog`: categorías, productos globales/personalizados, perfiles, porciones, cálculo nutricional y búsqueda.
- `diary`: snapshots históricos, registros diarios, agregación y resumen.
- `goals`: objetivos manuales y progreso nutricional.
- `common`: contratos de reloj/identificadores, errores, fechas, unidades y cantidades.

## Dependencias y extensiones

Un caso de uso es una clase sin decoradores. Recibe interfaces por el constructor y coordina reglas; nunca usa `inject`, `HttpClient`, señales ni DTO. Un repositorio se declara junto al contexto que lo consume, devuelve modelos de dominio y evita conceptos del proveedor. Sus implementaciones pertenecen a `data` o al composition root.

Las pruebas `*.spec.ts` usan Jasmine, fakes deterministas y objetos puros. No requieren TestBed, DOM, red, temporizadores reales ni repositorios de producción en memoria.

Está prohibido importar `@angular/*`, `@ionic/*`, `@capacitor/*`, `@supabase/*`, `rxjs`, `@data/*`, `@presentation/*`, `data` o `presentation` desde esta carpeta.
