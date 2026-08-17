# Cálculo nutricional

Masa usa mg, g y kg; volumen usa ml y l; unidad y porción son familias abstractas independientes. Solo
se convierte dentro de la misma familia. Para cantidad directa, el factor es cantidad convertida entre
referencia. Para porción, es cantidad por equivalencia convertida entre referencia. Cada nutriente se
multiplica por el factor. PostgreSQL conserva precisión `numeric`; la interfaz redondea al presentar.
