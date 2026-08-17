// ─── Dimensions ──────────────────────────────────────────────────────────────

export type Dimension = 'mass' | 'volume' | 'count';

// ─── Units ───────────────────────────────────────────────────────────────────

export type MassUnit = 'milligram' | 'gram' | 'kilogram';
export type VolumeUnit = 'milliliter' | 'liter';
export type CountUnit = 'unit' | 'serving';

export type MeasurementUnit = MassUnit | VolumeUnit | CountUnit;

// ─── Dimension lookup ────────────────────────────────────────────────────────

export function dimensionOf(unit: MeasurementUnit): Dimension {
  const mass: MassUnit[] = ['milligram', 'gram', 'kilogram'];
  const volume: VolumeUnit[] = ['milliliter', 'liter'];
  if ((mass as MeasurementUnit[]).includes(unit)) return 'mass';
  if ((volume as MeasurementUnit[]).includes(unit)) return 'volume';
  return 'count';
}

// ─── Conversion to grams / milliliters ───────────────────────────────────────

/** Converts a mass value to grams. */
export function toGrams(value: number, unit: MassUnit): number {
  switch (unit) {
    case 'milligram':
      return value / 1000;
    case 'gram':
      return value;
    case 'kilogram':
      return value * 1000;
  }
}

/** Converts a volume value to milliliters. */
export function toMilliliters(value: number, unit: VolumeUnit): number {
  switch (unit) {
    case 'milliliter':
      return value;
    case 'liter':
      return value * 1000;
  }
}
