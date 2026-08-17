# Ciclo de vida del producto personalizado

```text
Crear → Activo → Editar → Desactivar
```

La creación fuerza propietario de sesión, origen personalizado, estado sin verificar y actividad. La
edición conserva ID, propietario, origen y fecha de creación, y sustituye nutrición y porciones de
forma atómica. La desactivación es idempotente y oculta el producto de búsquedas y URLs normales sin
borrar sus relaciones. No existe publicación global ni restauración en esta etapa.
