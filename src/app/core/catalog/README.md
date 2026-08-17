# Dominio de catálogo

El dominio diferencia productos globales y personalizados mediante `source`. Los personalizados
siempre requieren propietario, permanecen sin verificar y se gestionan con casos de uso de búsqueda,
detalle, creación, actualización y desactivación. La eliminación física no forma parte del contrato.

`SearchAvailableProductsUseCase` ofrece una lectura resumida y paginada de todos los productos
disponibles: globales activos y productos personales activos del usuario. Normaliza el texto y valida
origen, límite y desplazamiento antes de delegar en el repositorio.

Nombre, marca, código de barras, nutrición, cantidades y porciones se validan antes de persistir.
