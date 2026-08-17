import { NutrientCode, NutrientUnit } from '../../catalog/entities/nutrition';
import { ValidationError } from '../../common/errors/validation.error';
import { LocalDate } from '../../common/types/date-utils';
import { NutritionGoalSetId, UserId } from '../../user/value-objects/ids';

export type NutritionGoalComparisonType = 'target' | 'minimum' | 'maximum';
export const GOAL_METADATA: Readonly<
  Record<NutrientCode, { unit: NutrientUnit; comparisonType: NutritionGoalComparisonType }>
> = {
  energyKcal: { unit: 'kilocalorie', comparisonType: 'target' },
  protein: { unit: 'gram', comparisonType: 'target' },
  carbohydrates: { unit: 'gram', comparisonType: 'target' },
  fat: { unit: 'gram', comparisonType: 'target' },
  fiber: { unit: 'gram', comparisonType: 'minimum' },
  sugar: { unit: 'gram', comparisonType: 'maximum' },
  sodium: { unit: 'milligram', comparisonType: 'maximum' },
};
export interface NutritionGoalValue {
  readonly nutrientCode: NutrientCode;
  readonly targetAmount: number;
  readonly unit: NutrientUnit;
  readonly comparisonType: NutritionGoalComparisonType;
}
export interface NutritionGoalSet {
  readonly id: NutritionGoalSetId;
  readonly userId: UserId;
  readonly effectiveFrom: LocalDate;
  readonly effectiveTo?: LocalDate;
  readonly values: readonly NutritionGoalValue[];
  readonly createdAt: string;
  readonly updatedAt: string;
}
export type NutritionGoalStatus =
  | { readonly status: 'notConfigured' }
  | { readonly status: 'configured'; readonly goals: NutritionGoalSet };
export interface SetNutritionGoalsCommand {
  readonly energyKcal: number;
  readonly protein?: number;
  readonly carbohydrates?: number;
  readonly fat?: number;
  readonly fiber?: number;
  readonly sugar?: number;
  readonly sodium?: number;
}
export function validateGoalCommand(command: SetNutritionGoalsCommand): void {
  const limits: Readonly<Record<NutrientCode, readonly [number, number]>> = {
    energyKcal: [100, 10000],
    protein: [0.1, 2000],
    carbohydrates: [0.1, 2000],
    fat: [0.1, 2000],
    fiber: [0.1, 1000],
    sugar: [0.1, 1000],
    sodium: [1, 100000],
  };
  for (const code of Object.keys(limits) as NutrientCode[]) {
    const value = command[code];
    if (value === undefined) continue;
    const [min, max] = limits[code];
    if (!Number.isFinite(value) || value < min || value > max)
      throw new ValidationError('INVALID_NUTRITION_GOAL_VALUE', `Invalid value for ${code}`);
  }
}
