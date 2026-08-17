# Flujo del diario

```mermaid
flowchart LR
  A[Diario] --> B[Seleccionar comida]
  B --> C[Buscar producto]
  C --> D[Seleccionar producto]
  D --> E[Elegir cantidad]
  E --> F[Previsualizar]
  F --> G[Guardar snapshot]
  G --> H[Actualizar resumen]
```

La fecha y comida viajan como parámetros validados. Guardar regresa al día correspondiente; editar
permite cambiar fecha, comida y cantidad, mientras eliminar conserva intacto el catálogo.
