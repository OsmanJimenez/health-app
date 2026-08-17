# Búsqueda unificada

La búsqueda acepta texto opcional, origen y categoría. Tanto el cliente como PostgreSQL eliminan
espacios externos, reducen espacios repetidos y comparan contra `normalized_name`; el campo usa 400 ms
de debounce. Un identificador de solicitud impide que una respuesta obsoleta sustituya criterios más
recientes.

El ranking textual es: exacto personal, exacto global, prefijo personal, prefijo global, parcial
personal y parcial global; nombre e ID estabilizan el resultado. Sin texto, el nombre precede al origen
y al ID. La página solicita 21 filas, muestra 20 y usa la adicional como `hasMore`. Las páginas se
combinan por `source:id`, nunca por nombre.

La RPC no recibe propietario: usa `auth.uid()`, exige sesión y combina filtros explícitos con RLS. Solo
retorna los campos del listado y nunca expone `owner_user_id`. Un error al firmar una imagen conserva el
producto con placeholder.

Cuando los filtros no tienen resultados se ofrece crear un producto personal. El texto buscado viaja
como query param, se normaliza y valida de nuevo en el formulario. Al crear, editar o desactivar, un
servicio de invalidación solicita refrescar los listados conservando sus filtros.
