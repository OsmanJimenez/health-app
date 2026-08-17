# ADR-013: Arquitectura de información de la navegación principal

- Estado: aceptado
- Fecha: 2026-07-20

## Contexto

La aplicación tiene cinco destinos principales en la navegación inferior: Inicio, Bienestar,
Diario, Productos y Perfil. Varias capacidades crecieron originalmente como rutas de primer nivel,
lo que impedía identificar su pestaña propietaria, producía retornos inconsistentes y duplicaba
opciones entre pantallas.

## Decisión

Cada capacidad tendrá una única pestaña propietaria. Inicio puede mostrar resúmenes y accesos, pero
la consulta detallada, configuración o edición se realizará dentro de la feature propietaria.

| Pestaña   | Responsabilidad                                       | Rutas canónicas                |
| --------- | ----------------------------------------------------- | ------------------------------ |
| Inicio    | Resumen personalizable y accesos contextuales         | `/app/home`, `/app/home/:date` |
| Bienestar | Seguimiento, nutrición, objetivos y evolución         | `/app/wellness/**`             |
| Diario    | Registro de alimentos por fecha y momento             | `/app/diary/**`                |
| Productos | Búsqueda, biblioteca, catálogo y productos personales | `/app/products/**`             |
| Perfil    | Identidad, cuenta, apariencia, privacidad y datos     | `/app/profile/**`              |

### Bienestar

- `/app/wellness`
- `/app/wellness/nutrition`
- `/app/wellness/hydration`
- `/app/wellness/mood`
- `/app/wellness/weight`
- `/app/wellness/reminders`
- `/app/wellness/progress`
- `/app/wellness/history`
- `/app/wellness/goals`
- `/app/wellness/goals/edit`
- `/app/wellness/recommendations/:nutrient`

### Diario

- `/app/diary`
- `/app/diary/:date`
- `/app/diary/sections`
- `/app/diary/:date/add`
- `/app/diary/:date/add/:source/:productId`
- `/app/diary/:date/entry/:entryId/edit`

### Productos

- `/app/products`
- `/app/products/favorites`
- `/app/products/recent`
- `/app/products/catalog`
- `/app/products/catalog/product/:productId`
- `/app/products/mine`
- `/app/products/mine/new`
- `/app/products/mine/:productId`
- `/app/products/mine/:productId/edit`

### Perfil

- `/app/profile`
- `/app/profile/edit`
- `/app/profile/settings`
- `/app/profile/privacy`
- `/app/profile/data`

## Compatibilidad

Las rutas antiguas de historial, progreso, objetivos, recomendaciones, catálogo y configuración se
mantienen temporalmente como redirecciones. Los enlaces nuevos deben usar exclusivamente las rutas
canónicas. Las redirecciones podrán eliminarse en una versión mayor después de revisar enlaces
externos y preferencias persistidas.

## Reglas de navegación

1. Una página principal nunca muestra una acción “Volver” hacia otra pestaña principal.
2. Una subpágina retorna a su padre dentro de la misma pestaña propietaria.
3. La URL de una subpágina conserva el prefijo de su pestaña para mantener seleccionado el tab.
4. Un salto entre features debe ser explícito y conservar el contexto necesario, por ejemplo la
   fecha del diario o el nutriente de una recomendación.
5. Los formularios, filtros avanzados y operaciones destructivas no se duplican en Inicio.

## Reglas de contenido

- Inicio: resume y enlaza; no administra features completas.
- Bienestar: posee objetivos, recomendaciones, progreso e historial, aunque utilice datos del
  diario o del catálogo.
- Diario: posee el registro diario; no repite el resumen configurable de Inicio.
- Productos: posee búsqueda, guardados y CRUD de productos; las recomendaciones solo enlazan a sus
  detalles.
- Perfil: posee cuenta y preferencias; no enlaza herramientas de seguimiento como si fueran
  configuración de cuenta.

## Criterios mobile-first para las siguientes fases

- Sin desbordamiento horizontal desde 320 px.
- Objetivos táctiles de al menos 44 por 44 px.
- Respeto de `safe-area-inset-*` y de la navegación inferior.
- Una columna primaria en móvil; columnas adicionales solo cuando mejoren la lectura en tablet o
  web.
- Acciones primarias visibles sin competir con el título ni quedar cubiertas por el tab bar.
- Estados activos y seleccionados identificables sin depender exclusivamente del color.
- Colores procedentes de tokens semánticos con contraste verificable en temas claro y oscuro.
- Textos extensos y escalado tipográfico sin superposición ni pérdida de acciones.

## Validación por fase

La validación automatizada autorizada consiste en formato, lint, compilación Angular e inventarios
estáticos de rutas, enlaces e iconos. No se ejecutarán pruebas unitarias ni herramientas que inicien
Chrome. La revisión visual móvil se realizará con inspección de código y las capturas o dispositivos
que aporte el usuario.

## Consecuencias

- La navegación inferior mantiene la pestaña correcta en todas las subpáginas canónicas.
- Las siguientes fases pueden rediseñar cada área sin volver a decidir su propiedad.
- Existen redirecciones adicionales durante la transición.
- Los enlaces internos y documentación deben usar las nuevas rutas aunque las antiguas continúen
  funcionando.
