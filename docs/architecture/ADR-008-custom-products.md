# ADR-008: productos personalizados privados

## Decisión

Cada producto personalizado pertenece al `auth.uid()` de la sesión, tiene origen `custom`, estado
`unverified` y es privado por RLS. El propietario no llega desde la UI ni como argumento RPC.

Creación y actualización de producto, nutrición, nutrientes y porciones se ejecutan en funciones
PostgreSQL transaccionales `SECURITY DEFINER`, con `search_path` vacío, sesión validada y permisos de
ejecución exclusivos para `authenticated`. El cliente no tiene permiso de `DELETE` sobre productos ni
sus relaciones. “Eliminar” desactiva el registro para conservar futuras referencias históricas.

Se agregó `custom_brand_name` porque una marca escrita por el usuario no debe crear una marca global.
La energía y referencia nutricional son obligatorias; las porciones son opcionales y admiten una sola
predeterminada.

Las fotografías viven en Storage privado bajo la carpeta del usuario. PostgreSQL y Storage no forman
una única transacción: un fallo de imagen no revierte el producto. El reemplazo sube primero, cambia la
referencia y después intenta retirar el objeto anterior.

Los catálogos global y personal permanecen separados para mantener intención, permisos y consultas
claras; la búsqueda unificada pertenece a otra etapa.
