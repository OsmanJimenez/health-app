# Infraestructura del diario

La lectura recupera entradas y nutrientes mediante una selección relacional, sin consultar productos.
Las escrituras utilizan exclusivamente `create_food_diary_entry`, `update_food_diary_entry` y
`delete_food_diary_entry`; el cliente no puede insertar ni modificar snapshots directamente.
