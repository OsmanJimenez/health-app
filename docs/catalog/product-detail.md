# Detalle de producto global

El detalle restringe la referencia a origen global y productos activos. Muestra nombre, descripción,
marca, categoría, código de barras cuando existe, imágenes, referencia nutricional, nutrientes
informados, porciones, verificación y fecha de actualización.

Los nutrientes ausentes se omiten y un valor cero se conserva. Las unidades y números se formatean
en español en el mapper de presentación. Las imágenes permanecen en el bucket privado
`product-images`; un fallo al firmar o cargar una imagen usa un placeholder sin bloquear los datos.
