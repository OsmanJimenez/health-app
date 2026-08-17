# Fotografías de productos personalizados

- Bucket privado: `product-images`.
- Ruta: `users/{userId}/{productId}/{uuid}.{jpg|png|webp}`.
- MIME: JPEG, PNG o WebP.
- Tamaño máximo: 5 MB.
- El nombre original nunca se utiliza como ruta.

Al crear o reemplazar, primero se sube el objeto y luego una RPC asocia la referencia. Tras confirmar
la nueva referencia se intenta eliminar la anterior. Al quitar una imagen se retira primero la
referencia y después el objeto. Si la limpieza de Storage falla, la referencia correcta se conserva y
el objeto huérfano queda pendiente para una política administrativa futura.

Las URLs firmadas duran una hora y se cachean 55 minutos. El caché se invalida al reemplazar o quitar.
PostgreSQL y Storage no ofrecen atomicidad conjunta; un fallo de fotografía no revierte el producto.
