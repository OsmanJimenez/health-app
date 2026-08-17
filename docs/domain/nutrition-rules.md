# Reglas nutricionales

## Perfil y proporción

Cada perfil declara una cantidad de referencia, por ejemplo `100 g`, `100 ml`, `30 g` o `1 serving`, y exige energía. Los demás nutrientes pueden no estar informados; ausencia no significa cero.

El cálculo usa `consumido / referencia`. Si 100 g aportan 200 kcal y 10 g de proteína, 50 g aportan 100 kcal y 5 g. Masa se normaliza a gramos y volumen a mililitros; no se inventan conversiones entre dimensiones.

Una porción traduce conteo explícito: si un paquete equivale a 30 g, dos paquetes equivalen a 60 g. Sin esa equivalencia, un conteo no puede calcularse contra masa o volumen.

Los cálculos conservan precisión hasta producir cada resultado y entonces redondean a cuatro decimales usando valores numéricos, no cadenas.

## Historial, resumen y objetivos

El registro guarda un snapshot independiente del producto. Los resúmenes suman exclusivamente snapshots, globalmente y por comida, por lo que cambios futuros del catálogo no alteran el pasado.

Los objetivos son manuales, positivos y usan la unidad propia del nutriente. Para cada objetivo se calcula consumido, restante (mínimo cero), exceso (mínimo cero), porcentaje y estado `below`, `met` o `exceeded`. Un porcentaje puede superar 100; un nutriente sin objetivo no genera progreso artificial.
