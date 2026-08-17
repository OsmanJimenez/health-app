import { IncompatibleMeasurementError } from '../errors/incompatible-measurement.error';
import { ValidationError } from '../errors/validation.error';

import {
  type Dimension,
  type MeasurementUnit,
  dimensionOf,
  toGrams,
  toMilliliters,
  type MassUnit,
  type VolumeUnit,
} from './units';

/**
 * Immutable value object representing a measured quantity.
 * Value must be finite and greater than zero.
 */
export class Quantity {
  readonly dimension: Dimension;

  private constructor(
    readonly value: number,
    readonly unit: MeasurementUnit,
  ) {
    this.dimension = dimensionOf(unit);
  }

  static of(value: number, unit: MeasurementUnit): Quantity {
    if (!Number.isFinite(value)) {
      throw new ValidationError('INVALID_QUANTITY', 'Quantity value must be finite', 'value');
    }
    if (value <= 0) {
      throw new ValidationError(
        'INVALID_QUANTITY',
        'Quantity value must be greater than zero',
        'value',
      );
    }
    return new Quantity(value, unit);
  }

  /**
   * Converts this quantity to a canonical base unit (grams or milliliters).
   * Count units are returned as-is.
   */
  toBaseValue(): number {
    if (this.dimension === 'mass') return toGrams(this.value, this.unit as MassUnit);
    if (this.dimension === 'volume') return toMilliliters(this.value, this.unit as VolumeUnit);
    return this.value;
  }

  /**
   * Returns the ratio of this quantity relative to a reference quantity.
   * Both must share the same dimension.
   */
  ratioTo(reference: Quantity): number {
    if (this.dimension !== reference.dimension) {
      throw new IncompatibleMeasurementError(
        `Cannot compare ${this.dimension} with ${reference.dimension}`,
      );
    }
    if (this.dimension === 'count' && this.unit !== reference.unit) {
      throw new IncompatibleMeasurementError(
        `Cannot compare count units "${this.unit}" and "${reference.unit}" without a serving`,
      );
    }
    return this.toBaseValue() / reference.toBaseValue();
  }

  equals(other: Quantity): boolean {
    return this.toBaseValue() === other.toBaseValue() && this.dimension === other.dimension;
  }
}
