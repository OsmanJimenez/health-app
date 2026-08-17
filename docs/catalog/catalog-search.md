# Búsqueda del catálogo

La búsqueda elimina espacios externos, reduce espacios internos y aplica debounce de 400 ms. Una
búsqueda vacía no añade filtro textual. Toda consulta exige `source = global` e `is_active = true`.

La página contiene 20 elementos y consulta uno adicional para `hasMore`. El orden estable usa
`normalized_name` seguido de `id`. Los índices existentes de origen, actividad, categoría, nombre y
trigramas respaldan filtros y búsqueda. Un contador incremental impide que respuestas antiguas
reemplacen criterios nuevos; la combinación final también elimina IDs duplicados.

El filtro obligatorio lista categorías activas y ofrece “Todas”. El filtro por marca se aplaza porque
no existe todavía un caso de uso limpio para listar marcas activas.
