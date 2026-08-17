# Políticas RLS

| Recurso                              | anon       | authenticated global           | authenticated owner                 | service role             |
| ------------------------------------ | ---------- | ------------------------------ | ----------------------------------- | ------------------------ |
| Referencias                          | Sin acceso | Lectura                        | Lectura                             | Administración confiable |
| Productos                            | Sin acceso | Lectura de activos             | CRUD de custom propios              | Administración confiable |
| Perfil/nutrientes/porciones/imágenes | Sin acceso | Lectura si el padre es visible | CRUD si el padre es custom propio   | Administración confiable |
| Storage `product-images`             | Sin acceso | Lectura de `global/`           | Lectura/escritura en `users/{uid}/` | Administración confiable |

RLS está habilitado en todas las tablas públicas. `anon` no recibe privilegios y `authenticated` recibe únicamente operaciones necesarias. Cada política hija comprueba el producto padre tanto en `USING` como en `WITH CHECK`; `(select auth.uid())` y los índices de propietario soportan estas consultas.
