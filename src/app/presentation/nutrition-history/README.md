# Historial nutricional — presentation

`/app/wellness/history` conserva periodo y nutriente mientras vive el shell autenticado. La ruta anterior `/app/history` redirige por compatibilidad. Cambiar el nutriente recalcula la vista localmente; no consulta la red. Diario y objetivos invalidan el resultado, y cerrar sesión limpia el estado.
