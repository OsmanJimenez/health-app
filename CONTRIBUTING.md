# Contribuir a Health App

## Ramas

- `main` — rama principal protegida. No se permiten commits directos.
- `feat/<descripción>` — nuevas funcionalidades.
- `fix/<descripción>` — correcciones de errores.
- `chore/<descripción>` — tareas de mantenimiento, configuración.
- `docs/<descripción>` — documentación.
- `refactor/<descripción>` — refactorizaciones sin cambio de comportamiento.

## Pull Requests

- Todo cambio debe llegar a `main` mediante un Pull Request.
- El PR debe pasar todos los checks de CI antes de ser mergeado.
- Usa el template de PR incluido en `.github/pull_request_template.md`.
- Al menos una revisión es requerida antes del merge.

## Conventional Commits

Usa el formato [Conventional Commits](https://www.conventionalcommits.org/):

```
<tipo>(<alcance>): <descripción corta>

[cuerpo opcional]

[footer opcional]
```

Tipos permitidos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`.

Ejemplos:

```
feat(presentation): add foundation page component
fix(core): correct entity validation logic
chore(ci): update Node version in workflow
```

## Antes de abrir un PR

Ejecuta localmente:

```bash
npm run format:check
npm run lint
npm run test:ci
npm run build
```

Todos deben terminar sin errores.

## Límites de arquitectura

Respeta estrictamente las dependencias entre capas definidas en `ADR-001`:

- `core` no importa de Angular, Ionic, Capacitor, Supabase, `data` ni `presentation`.
- `data` no importa de `presentation`.
- `presentation` no importa de `data` ni de Supabase directamente.

Las violaciones son detectadas automáticamente por ESLint.

## Prohibiciones

- No hagas commits directos a `main`.
- No incluyas secretos, tokens, credenciales ni claves API en el repositorio.
- No uses `any` explícito ni implícito.
- No desactives reglas de ESLint globalmente.
- No agregues dependencias para funcionalidades de etapas futuras (YAGNI).
