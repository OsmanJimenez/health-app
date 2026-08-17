import { NutritionGoalSet } from '@core/nutrition-goals/entities/nutrition-goal-set';
import { NutritionGoalComparison } from '@core/nutrition-goals/services/nutrition-goal-comparison.service';

import {
  NutritionGoalComparisonViewModel,
  NutritionGoalSetViewModel,
} from '../models/nutrition-goals.view-models';
const labels: Readonly<Record<string, string>> = {
  energyKcal: 'Energía',
  protein: 'Proteína',
  carbohydrates: 'Carbohidratos',
  fat: 'Grasas',
  fiber: 'Fibra',
  sugar: 'Azúcar',
  sodium: 'Sodio',
};
const units: Readonly<Record<string, string>> = { kilocalorie: 'kcal', gram: 'g', milligram: 'mg' };
const number = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
export class NutritionGoalsViewModelMapper {
  static goals(goals: NutritionGoalSet): NutritionGoalSetViewModel {
    return {
      effectiveLabel: new Intl.DateTimeFormat('es-CO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(`${goals.effectiveFrom}T12:00:00`)),
      values: goals.values.map((value) => ({
        code: value.nutrientCode,
        label: labels[value.nutrientCode],
        amount: `${number.format(value.targetAmount)} ${units[value.unit]}`,
        comparisonLabel:
          value.comparisonType === 'target'
            ? 'Objetivo'
            : value.comparisonType === 'minimum'
              ? 'Mínimo'
              : 'Máximo',
      })),
    };
  }
  static comparison(value: NutritionGoalComparison): NutritionGoalComparisonViewModel {
    const unit = units[value.unit];
    const consumed =
      value.consumedAmount === undefined
        ? 'Sin información'
        : `${number.format(value.consumedAmount)} ${unit}`;
    const percentage =
      value.progressRatio === undefined
        ? undefined
        : `${number.format(value.progressRatio * 100)} % de la referencia`;
    let difference: string | undefined;
    if (value.difference !== undefined)
      difference =
        value.difference > 0
          ? `${number.format(value.difference)} ${unit} por encima de la referencia`
          : value.difference < 0
            ? `${number.format(Math.abs(value.difference))} ${unit} por debajo de la referencia`
            : 'Referencia alcanzada';
    return {
      code: value.nutrientCode,
      label: labels[value.nutrientCode],
      consumedLabel: consumed,
      targetLabel: `${number.format(value.targetAmount)} ${unit}`,
      differenceLabel: difference,
      coverageLabel:
        value.coverage === 'partial'
          ? 'Datos parciales'
          : value.coverage === 'unavailable'
            ? 'Información insuficiente'
            : undefined,
      percentageLabel: percentage,
      visualRatio: Math.min(1, value.progressRatio ?? 0),
    };
  }
}
