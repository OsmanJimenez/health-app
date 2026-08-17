# Dominio del diario

El diario usa `LocalDate`, cuatro comidas ordenadas y snapshots nutricionales inmutables. Los casos de
uso validan fecha, comida y cantidad; `NutritionQuantityCalculator` convierte únicamente unidades de
la misma familia. Los resúmenes distinguen nutrientes ausentes de valores iguales a cero.
