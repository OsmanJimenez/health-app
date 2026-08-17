# Agregación histórica

Las fuentes son `food_diary_entries`, `food_diary_entry_nutrients`, `nutrition_goal_sets` y `nutrition_goal_values`. La RPC suma snapshots por fecha y devuelve tanto total como número de entradas informadas por nutriente. No consulta productos.

`core` completa cada fecha del intervalo, marca días vacíos y calcula:

- total del periodo;
- promedio por todos los días calendario;
- promedio por días con registros;
- cobertura completa, parcial o no disponible;
- comparación con el objetivo vigente en cada fecha.

Una RPC y una consulta de objetivos evitan N+1. El cliente recibe como máximo 366 puntos agregados, no entradas completas.
