import { FoodDiaryDay, FoodDiaryEntry, NutritionTotals } from '@core/diary/entities/food-log';

import {
  FoodDiaryDayViewModel,
  FoodDiaryEntryViewModel,
  NutritionTotalsViewModel,
} from '../models/food-diary.view-models';

const mealLabels: Readonly<Record<string, string>> = {
  breakfast: 'Desayuno',
  lunch: 'Almuerzo',
  dinner: 'Cena',
  snack: 'Snacks',
};
const unitLabels: Readonly<Record<string, string>> = {
  milligram: 'mg',
  gram: 'g',
  kilogram: 'kg',
  milliliter: 'ml',
  liter: 'l',
  unit: 'unidad',
  serving: 'porción',
};
const number = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
export class FoodDiaryViewModelMapper {
  static day(
    day: FoodDiaryDay,
    today: string,
    customLabels: ReadonlyMap<string, string> = new Map(),
  ): FoodDiaryDayViewModel {
    return {
      date: day.date,
      dateLabel: this.date(day.date, today),
      totals: this.totals(day.totals),
      meals: day.meals.map((meal) => ({
        type: meal.type,
        label: mealLabels[meal.type] ?? customLabels.get(meal.type) ?? 'Momento personalizado',
        energyLabel: `${number.format(meal.totals.energyKcal)} kcal`,
        entries: meal.entries.map((entry) => this.entry(entry)),
      })),
      empty: day.meals.every((meal) => !meal.entries.length),
    };
  }
  static entry(entry: FoodDiaryEntry): FoodDiaryEntryViewModel {
    const nutrients = new Map(entry.nutrients.map((item) => [item.nutrientCode, item.totalAmount]));
    const macros = [
      this.nutrientLabel(nutrients, 'protein', 'proteína'),
      this.nutrientLabel(nutrients, 'carbohydrates', 'carbohidratos'),
      this.nutrientLabel(nutrients, 'fat', 'grasas'),
    ].filter(Boolean);
    const unit = entry.selectedServing
      ? entry.selectedServing.label
      : (unitLabels[entry.quantityUnit] ?? entry.quantityUnit);
    return {
      id: entry.id.value,
      name: entry.productName,
      sourceLabel: entry.productSource === 'global' ? 'Global' : 'Personal',
      brandName: entry.brandName,
      quantityLabel: `${number.format(entry.quantity)} ${unit}`,
      energyLabel: `${number.format(nutrients.get('energyKcal') ?? 0)} kcal`,
      macrosLabel: macros.join(' · '),
    };
  }
  private static nutrientLabel(
    values: ReadonlyMap<string, number>,
    code: string,
    label: string,
  ): string {
    const value = values.get(code);
    return value === undefined ? '' : `${number.format(value)} g ${label}`;
  }
  private static totals(value: NutritionTotals): NutritionTotalsViewModel {
    return {
      energy: `${number.format(value.energyKcal)} kcal`,
      protein: value.protein === undefined ? undefined : `${number.format(value.protein)} g`,
      carbohydrates:
        value.carbohydrates === undefined ? undefined : `${number.format(value.carbohydrates)} g`,
      fat: value.fat === undefined ? undefined : `${number.format(value.fat)} g`,
    };
  }
  private static date(value: string, today: string): string {
    const parsed = new Date(`${value}T12:00:00`);
    const previous = new Date(`${today}T12:00:00`);
    previous.setDate(previous.getDate() - 1);
    const label = new Intl.DateTimeFormat('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(parsed);
    if (value === today) return `Hoy, ${label.replace(/^\w+, /, '')}`;
    if (value === this.local(previous)) return `Ayer, ${label.replace(/^\w+, /, '')}`;
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
  private static local(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
