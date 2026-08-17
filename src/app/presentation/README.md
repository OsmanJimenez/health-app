# Presentation

Capa de interfaz de usuario. Puede depender de `core`. No puede depender directamente de `data`.

## Contendrá

- Páginas
- Componentes
- Formularios
- Stores
- ViewModels
- Rutas
- Elementos visuales

## Restricciones

Esta capa **no debe importar** nada de:

- `@data/*`
- `@supabase/*`

La inyección de dependencias se realiza exclusivamente desde `app.config.ts` (composition root).
