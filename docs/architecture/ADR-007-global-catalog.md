# ADR-007: catálogo global

Se implementa un catálogo global autenticado, protegido también por onboarding y estrictamente de
solo lectura. La navegación principal expone el catálogo en `/app/products/catalog`; el detalle
vive en `/app/products/catalog/product/:productId`. Las rutas anteriores bajo `/app/catalog`
redirigen por compatibilidad.

El listado utiliza una proyección de dominio ligera y una consulta relacional única. La página de
detalle carga el agregado completo. La paginación pide 21 filas para mostrar 20 y deriva `hasMore`
de la fila adicional. El orden es `normalized_name ASC, id ASC`.

Presentación mantiene ViewModels y estado con Signals, debounce de 400 ms, identificadores de
solicitud y deduplicación por ID. Las imágenes privadas se resuelven mediante un contrato de core;
data genera URLs firmadas por una hora y las cachea 55 minutos.

Los productos personalizados se excluyen porque su experiencia de gestión pertenece a otra etapa.
