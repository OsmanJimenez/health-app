# ADR-009: búsqueda unificada de productos

## Decisión

La tabla `products` continúa siendo la fuente única para productos globales y personales. La RPC
específica `search_available_products`, ejecutada como `SECURITY INVOKER`, consulta globales activos y
custom activos cuyo propietario es `auth.uid()`. RLS sigue siendo la barrera de seguridad y la función
añade filtros explícitos; `anon` y `public` no tienen permiso de ejecución.

La operación admite origen (`all`, `global`, `custom`), categoría y texto normalizado. Con texto ordena
por coincidencia exacta, prefijo y parcial, priorizando el producto personal dentro de cada nivel; sin
texto ordena por nombre, personal antes que global e ID. Una sola consulta y un único offset evitan los
saltos y duplicados que produciría mezclar dos paginaciones. Se solicita un elemento adicional para
calcular `hasMore` sin conteo.

`core` expone un `ProductSummary` pequeño en lugar del agregado completo. Presentación lo transforma en
un ViewModel unificado cuya identidad es origen más ID. El origen determina la etiqueta y la ruta al
detalle global o personal. El store se mantiene durante la vida del shell autenticado.

Favoritos, recientes, popularidad y frecuencia de consumo quedan excluidos hasta una etapa posterior.
