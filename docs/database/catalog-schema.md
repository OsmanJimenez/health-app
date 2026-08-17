# Esquema del catálogo

```mermaid
erDiagram
  CATEGORIES ||--o{ PRODUCTS : clasifica
  BRANDS ||--o{ PRODUCTS : marca
  PRODUCTS ||--|| PRODUCT_NUTRITION_PROFILES : define
  PRODUCTS ||--o{ PRODUCT_NUTRIENTS : contiene
  NUTRIENTS ||--o{ PRODUCT_NUTRIENTS : identifica
  PRODUCTS ||--o{ PRODUCT_SERVINGS : ofrece
  PRODUCTS ||--o{ PRODUCT_IMAGES : referencia
```

`categories`, `brands` y `nutrients` son referencias administradas. `products` diferencia `global` sin dueño y `custom` con `auth.users` como propietario. Checks impiden verificar custom o asignar dueño a global.

El perfil uno-a-uno define cantidad/unidad de referencia; nutrientes usan `numeric(14,4)` y clave compuesta. Porciones e imágenes tienen índices parciales para una única predeterminada/principal. Las imágenes almacenan rutas, no URLs.

Los nombres se normalizan con una función inmutable usada en columnas generadas. Hay índices B-tree para relaciones/RLS, GIN trigram para búsqueda parcial, unicidad de códigos globales y unicidad de códigos custom por dueño.
