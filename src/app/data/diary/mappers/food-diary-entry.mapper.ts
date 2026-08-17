import { NutrientCode, NutrientUnit } from '@core/catalog/entities/nutrition';
import { ProductSource } from '@core/catalog/entities/product';
import { toLocalDate } from '@core/common/types/date-utils';
import { MeasurementUnit } from '@core/common/types/units';
import { FoodDiaryEntry, ConsumptionQuantityMode } from '@core/diary/entities/food-log';
import { FoodDiaryEntryId, ProductId, UserId } from '@core/user/value-objects/ids';

import { FoodDiaryEntryRecord } from '../dto/food-diary.dto';

export class FoodDiaryEntryMapper {
  static toDomain(row: FoodDiaryEntryRecord): FoodDiaryEntry {
    return {
      id: FoodDiaryEntryId.create(row.id),
      userId: UserId.create(row.user_id),
      consumedOn: toLocalDate(row.consumed_on),
      mealType: row.meal_type,
      productId: row.product_id ? ProductId.create(row.product_id) : undefined,
      productSource: row.product_source_snapshot as ProductSource,
      productName: row.product_name_snapshot,
      brandName: row.brand_name_snapshot ?? undefined,
      categoryName: row.category_name_snapshot,
      quantityMode: row.quantity_mode as ConsumptionQuantityMode,
      quantity: row.quantity,
      quantityUnit: row.quantity_unit_snapshot as MeasurementUnit,
      calculationFactor: row.calculation_factor,
      nutritionReference: {
        value: row.nutrition_reference_value_snapshot,
        unit: row.nutrition_reference_unit_snapshot as MeasurementUnit,
      },
      selectedServing:
        row.serving_label_snapshot &&
        row.serving_equivalent_value_snapshot &&
        row.serving_equivalent_unit_snapshot
          ? {
              servingId: row.selected_serving_id_snapshot ?? undefined,
              label: row.serving_label_snapshot,
              equivalentValue: row.serving_equivalent_value_snapshot,
              equivalentUnit: row.serving_equivalent_unit_snapshot as MeasurementUnit,
            }
          : undefined,
      nutrients: row.food_diary_entry_nutrients.map((item) => ({
        nutrientCode: item.nutrient_code as NutrientCode,
        unit: item.unit_snapshot as NutrientUnit,
        amountPerReference: item.amount_per_reference_snapshot,
        totalAmount: item.total_amount,
      })),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
