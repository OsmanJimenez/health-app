# ADR-011: objetivos nutricionales versionados

## Decisión

Los objetivos se configuran manualmente; no se usan perfil, peso ni fórmulas metabólicas. Cada conjunto
tiene vigencia por fecha, energía obligatoria y nutrientes opcionales. Una RPC transaccional
`SECURITY DEFINER` serializa por usuario mediante advisory lock, cierra el periodo anterior y escribe
unidades y tipos de comparación derivados. RLS permite únicamente lectura propia y bloquea escritura
directa.

Las comparaciones son derivadas y nunca se persisten. Target, mínimo y máximo describen relaciones
numéricas, no valoraciones médicas. La cobertura hace visibles nutrientes ausentes y evita presentar
diferencias parciales como certezas. El lenguaje es neutral y no ofrece recomendaciones.
