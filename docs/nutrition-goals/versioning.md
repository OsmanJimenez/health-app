# Versionado de objetivos

`effective_to = NULL` identifica el periodo abierto y un índice parcial permite solo uno por usuario.
Un cambio posterior cierra el anterior el día previo y abre el nuevo hoy. Un segundo cambio el mismo
día reemplaza sus valores sin crear otra versión. Un trigger impide solapamientos y la consulta
histórica selecciona el periodo que contiene la fecha, sin retroactividad.
