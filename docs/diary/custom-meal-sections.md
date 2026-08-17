# Secciones personalizadas del diario

Desayuno, almuerzo, cena y snacks son secciones reservadas. Cada usuario puede crear secciones privadas adicionales de 2 a 40 caracteres. Internamente se identifican como `custom:<uuid>` para que renombrarlas no modifique entradas existentes.

La RPC del diario acepta una sección personalizada únicamente cuando está activa y pertenece a `auth.uid()`. Retirar una sección evita registros nuevos en ella, pero conserva los snapshots y el historial. RLS impide consultar configuraciones de otros usuarios.

La pantalla de diario agrega las secciones activas aunque estén vacías. Las secciones antiguas con entradas siguen apareciendo con sus datos históricos.
