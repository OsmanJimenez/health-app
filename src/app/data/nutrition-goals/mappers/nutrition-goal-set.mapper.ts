import { NutrientCode } from '@core/catalog/entities/nutrition';
import { toLocalDate } from '@core/common/types/date-utils';
import { GOAL_METADATA, NutritionGoalSet } from '@core/nutrition-goals/entities/nutrition-goal-set';
import { NutritionGoalSetId, UserId } from '@core/user/value-objects/ids';

import { NutritionGoalSetRecord } from '../dto/nutrition-goals.dto';
const order: readonly NutrientCode[] = [
  'energyKcal',
  'protein',
  'carbohydrates',
  'fat',
  'fiber',
  'sugar',
  'sodium',
];
export class NutritionGoalSetMapper {
  static toDomain(row: NutritionGoalSetRecord): NutritionGoalSet {
    const values = row.nutrition_goal_values
      .map((item) => {
        const code = item.nutrient_code as NutrientCode;
        const metadata = GOAL_METADATA[code];
        if (
          !metadata ||
          metadata.unit !== item.unit ||
          metadata.comparisonType !== item.comparison_type
        )
          throw new Error('Inconsistent nutrition goal value');
        return {
          nutrientCode: code,
          targetAmount: item.target_amount,
          unit: item.unit,
          comparisonType: item.comparison_type,
        };
      })
      .sort((a, b) => order.indexOf(a.nutrientCode) - order.indexOf(b.nutrientCode));
    if (!values.some((item) => item.nutrientCode === 'energyKcal'))
      throw new Error('Energy goal is required');
    return {
      id: NutritionGoalSetId.create(row.id),
      userId: UserId.create(row.user_id),
      effectiveFrom: toLocalDate(row.effective_from),
      effectiveTo: row.effective_to ? toLocalDate(row.effective_to) : undefined,
      values,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
