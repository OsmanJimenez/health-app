# Infraestructura del catálogo

El listado usa una selección relacional ligera sobre productos globales activos. Categoría, marca,
energía, perfil de referencia, porción predeterminada e imagen principal llegan en una sola consulta,
evitando N+1. Se solicita `limit + 1` para calcular `hasMore` sin ejecutar `count`.

El detalle reutiliza la carga completa existente. Las rutas de Storage se convierten en URLs firmadas
de una hora y se cachean 55 minutos en memoria. El bucket `product-images` permanece privado.

Los productos personalizados se crean y actualizan mediante RPC transaccionales. La búsqueda privada
usa una proyección relacional ligera y filtros explícitos por propietario, origen y estado activo.
La desactivación reemplaza cualquier eliminación física desde el cliente.

La búsqueda unificada usa la RPC tipada `search_available_products`. PostgreSQL resuelve en una sola
consulta seguridad, filtros, marca visible, imagen principal y ranking; el cliente solicita `limit +
1` para producir una única página y calcular `hasMore` sin conteo total.
