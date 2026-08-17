# Catálogo global

La presentación consume exclusivamente casos de uso y `ProductImageUrlResolver`. Los stores con
Signals coordinan búsqueda, paginación, refresco, resolución de imágenes y descarte de respuestas
obsoletas. Los componentes no conocen Supabase ni DTOs.

Rutas canónicas: `/app/products/catalog` y `/app/products/catalog/product/:productId`. Las rutas anteriores bajo `/app/catalog` redirigen por compatibilidad. El catálogo global es de solo lectura.
