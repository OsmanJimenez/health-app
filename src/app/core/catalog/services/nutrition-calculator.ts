import { IncompatibleMeasurementError } from '../../common/errors/incompatible-measurement.error';
import { Quantity } from '../../common/types/quantity';
import { NutrientValue, NutritionProfile } from '../entities/nutrition';
import { Serving } from '../entities/product';

const round = (value: number): number => Math.round((value + Number.EPSILON) * 10_000) / 10_000;

export class NutritionCalculator {
  calculate(
    profile: NutritionProfile,
    consumed: Quantity,
    serving?: Serving,
  ): readonly NutrientValue[] {
    let effective = consumed;
    if (consumed.dimension === 'count' && serving) {
      if (consumed.unit !== 'serving' && consumed.unit !== 'unit') {
        throw new IncompatibleMeasurementError('Unsupported count unit');
      }
      effective = Quantity.of(
        consumed.value * serving.equivalentQuantity.value,
        serving.equivalentQuantity.unit,
      );
    }
    const ratio = effective.ratioTo(profile.referenceQuantity);
    return profile.nutrients.map((item) =>
      NutrientValue.create(item.code, round(item.value * ratio), item.unit),
    );
  }
}
