import { NutrientCode, NutrientValue, NutritionProfile } from '../../catalog/entities/nutrition';
import { Serving } from '../../catalog/entities/product';
import { Quantity } from '../../common/types/quantity';
import { FoodDiaryEntry, NutritionTotals } from '../entities/food-log';

export class NutritionQuantityCalculator {
  factorForReference(profile: NutritionProfile, amount: number): number {
    return Quantity.of(amount, profile.referenceQuantity.unit).ratioTo(profile.referenceQuantity);
  }
  factorForServing(profile: NutritionProfile, serving: Serving, count: number): number {
    const effective = Quantity.of(
      serving.equivalentQuantity.value * count,
      serving.equivalentQuantity.unit,
    );
    return effective.ratioTo(profile.referenceQuantity);
  }
  totals(profile: NutritionProfile, factor: number): readonly NutrientValue[] {
    return profile.nutrients.map((item) =>
      NutrientValue.create(item.code, item.value * factor, item.unit),
    );
  }
}

export class DailyNutritionSummaryCalculator {
  calculate(entries: readonly FoodDiaryEntry[]): NutritionTotals {
    const values = new Map<NutrientCode, number>();
    entries.forEach((entry) =>
      entry.nutrients.forEach((item) =>
        values.set(item.nutrientCode, (values.get(item.nutrientCode) ?? 0) + item.totalAmount),
      ),
    );
    return {
      energyKcal: values.get('energyKcal') ?? 0,
      ...this.optional(values, 'protein'),
      ...this.optional(values, 'carbohydrates'),
      ...this.optional(values, 'fat'),
      ...this.optional(values, 'fiber'),
      ...this.optional(values, 'sugar'),
      ...this.optional(values, 'sodium'),
      coverage: {
        energyKcal: this.coverage(entries, 'energyKcal'),
        protein: this.coverage(entries, 'protein'),
        carbohydrates: this.coverage(entries, 'carbohydrates'),
        fat: this.coverage(entries, 'fat'),
        fiber: this.coverage(entries, 'fiber'),
        sugar: this.coverage(entries, 'sugar'),
        sodium: this.coverage(entries, 'sodium'),
      },
    };
  }
  private optional(values: ReadonlyMap<NutrientCode, number>, code: NutrientCode) {
    const value = values.get(code);
    return value === undefined ? {} : { [code]: value };
  }
  private coverage(entries: readonly FoodDiaryEntry[], code: NutrientCode) {
    const informed = entries.filter((entry) =>
      entry.nutrients.some((item) => item.nutrientCode === code),
    ).length;
    return !entries.length || informed === entries.length
      ? ('complete' as const)
      : informed
        ? ('partial' as const)
        : ('unavailable' as const);
  }
}
