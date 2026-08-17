import { InvalidNutrientUnitError } from '../../common/errors/invalid-nutrient-unit.error';
import { ValidationError } from '../../common/errors/validation.error';
import { Quantity } from '../../common/types/quantity';

export type NutrientCode =
  'energyKcal' | 'protein' | 'carbohydrates' | 'fat' | 'fiber' | 'sugar' | 'sodium';
export type NutrientUnit = 'kilocalorie' | 'gram' | 'milligram';

const units: Readonly<Record<NutrientCode, NutrientUnit>> = {
  energyKcal: 'kilocalorie',
  protein: 'gram',
  carbohydrates: 'gram',
  fat: 'gram',
  fiber: 'gram',
  sugar: 'gram',
  sodium: 'milligram',
};

export class NutrientValue {
  private constructor(
    readonly code: NutrientCode,
    readonly value: number,
    readonly unit: NutrientUnit,
  ) {}

  static create(code: NutrientCode, value: number, unit: NutrientUnit): NutrientValue {
    if (!Number.isFinite(value) || value < 0) {
      throw new ValidationError(
        'INVALID_NUTRIENT_VALUE',
        'Nutrient value must be finite and non-negative',
        code,
      );
    }
    if (units[code] !== unit) throw new InvalidNutrientUnitError(code, unit);
    return new NutrientValue(code, value, unit);
  }
}

export class NutritionProfile {
  readonly nutrients: readonly NutrientValue[];
  constructor(
    readonly referenceQuantity: Quantity,
    nutrients: readonly NutrientValue[],
    readonly updatedAt?: string,
  ) {
    const codes = nutrients.map(({ code }) => code);
    if (new Set(codes).size !== codes.length) {
      throw new ValidationError(
        'DUPLICATE_NUTRIENT',
        'Nutrition profile contains duplicate nutrients',
      );
    }
    if (!codes.includes('energyKcal')) {
      throw new ValidationError('ENERGY_REQUIRED', 'Nutrition profile requires energy');
    }
    this.nutrients = [...nutrients];
  }

  get(code: NutrientCode): NutrientValue | undefined {
    return this.nutrients.find((item) => item.code === code);
  }
}
