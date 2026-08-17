# ADR-012: historial y tendencias nutricionales

## Decisión

El historial se deriva de snapshots del diario y objetivos versionados. No se crean tablas de agregados: PostgreSQL agrega por usuario y rango mediante una función `SECURITY INVOKER`, mientras `core` completa los días sin registros. El rango inclusivo máximo es 366 días.

Se hacen dos operaciones acotadas: una RPC para totales y conteos informados y una consulta para objetivos solapados. RLS y `auth.uid()` preservan privacidad. La presentación conserva temporalmente el último periodo y lo invalida cuando cambian diario u objetivos; no persiste una caché analítica.

Cobertura y objetivos se evalúan históricamente por día. Las tendencias son descriptivas, neutrales y nunca recomendaciones, diagnósticos ni interpretaciones médicas.

## Consecuencias

Se evita duplicar datos y depender del producto actual. La gráfica dispone de alternativa textual y los días vacíos permanecen visibles. Si mediciones reales justifican agregados persistentes, deberán decidirse en otro ADR.
