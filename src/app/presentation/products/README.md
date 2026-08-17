# Presentación de productos disponibles

`/app/products` es la entrada principal del catálogo. Su store vive en el shell autenticado para
conservar texto, origen, categoría y resultados al abrir un detalle y regresar. La página no consulta
infraestructura: consume casos de uso, mapea resúmenes a ViewModels y resuelve imágenes mediante el
contrato de `core`.

La identidad visual y de deduplicación es `source:id`. Las rutas de detalle se deciden en el mapper:
los globales abren el catálogo y los personales su detalle privado. Un coordinador de invalidación
refresca la lista tras crear, editar o desactivar un producto personal sin acoplar sus stores.
