# ADR-010: diario de alimentación

## Decisión

El diario se identifica por fecha local PostgreSQL `date` y contiene desayuno, almuerzo, cena y snacks.
Cada entrada copia nombre, origen, marca, categoría, referencia, porción y nutrientes. El producto
actual sirve para crear una entrada, pero nunca para reconstruir el histórico.

Tres RPC `SECURITY DEFINER` realizan escrituras transaccionales porque `authenticated` solo posee
`SELECT` sobre las tablas. Las funciones obtienen `auth.uid()`, verifican propiedad y disponibilidad,
recalculan con `numeric` y tienen `search_path` vacío. RLS protege entradas y nutrientes.

Cantidad directa expresa unidades de referencia; una cantidad de porciones multiplica la equivalencia
capturada. Las entradas se eliminan físicamente sin afectar catálogo. La navegación principal pasa a
Diario, Productos y Perfil. Objetivos y funcionamiento offline quedan fuera de esta etapa.
