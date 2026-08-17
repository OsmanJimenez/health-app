# ADR-003: modelo de dominio nutricional independiente

## Estado

Aceptado — 2026-07-18.

## Decisión

El dominio se implementa como TypeScript puro e independiente de frameworks y almacenamiento. Los casos de uso son clases con inyección tradicional de contratos; `Clock` e `IdGenerator` eliminan dependencias de plataforma y hacen las pruebas deterministas.

Los productos son una unión discriminada: los globales pueden estar verificados y no tienen dueño; los personalizados siempre tienen `ownerUserId`. Los identificadores nominales evitan mezclar entidades.

Las cantidades expresan dimensión y unidad. Solo se convierten masa con masa, volumen con volumen y conteos equivalentes; una porción explícita puede traducir conteo a masa o volumen. El perfil admite cualquier cantidad de referencia válida.

Al registrar consumo se copia un snapshot con nombre, cantidad y nutrientes calculados. El diario y sus resúmenes leen esa copia, de modo que editar un producto no reescribe el historial.

No se añade una biblioteca decimal: se conserva la precisión de `number` durante la operación y se redondea el resultado a cuatro decimales. Si el producto exige precisión financiera o clínica mayor, se reevaluará con evidencia.

## Consecuencias

La infraestructura deberá mapear sus DTO a estos modelos y proporcionar reloj, identificadores y repositorios. El dominio puede probarse sin Angular y sus contratos permiten futuras implementaciones local/remota sin modelar tablas.
