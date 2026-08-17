import {
  NutrientCode,
  NutrientUnit,
  NutrientValue,
  NutritionProfile,
} from '@core/catalog/entities/nutrition';
import {
  Category,
  CustomProductSummary,
  ProductSummary,
  GlobalProductSummary,
  Product,
  Serving,
  createCustomProduct,
  createGlobalProduct,
  createServing,
} from '@core/catalog/entities/product';
import { ValidationError } from '@core/common/errors/validation.error';
import { Quantity } from '@core/common/types/quantity';
import { MeasurementUnit } from '@core/common/types/units';
import { CategoryId, ProductId, UserId } from '@core/user/value-objects/ids';

import {
  CategoryRow,
  AvailableProductRow,
  GlobalProductSummaryRecord,
  CustomProductSummaryRecord,
  ProductImageRow,
  ProductRecord,
  ServingRow,
} from '../dto/catalog.dto';

export class DataMappingError extends Error {
  constructor(
    readonly recordId: string,
    message: string,
  ) {
    super(message);
    this.name = 'DataMappingError';
  }
}
const measurementUnits: readonly MeasurementUnit[] = [
  'milligram',
  'gram',
  'kilogram',
  'milliliter',
  'liter',
  'unit',
  'serving',
];
const nutrientCodes: readonly NutrientCode[] = [
  'energyKcal',
  'protein',
  'carbohydrates',
  'fat',
  'fiber',
  'sugar',
  'sodium',
];
const nutrientUnits: readonly NutrientUnit[] = ['kilocalorie', 'gram', 'milligram'];

export class CategoryMapper {
  static toDomain(row: CategoryRow): Category {
    return {
      id: CategoryId.create(row.id),
      name: row.name,
      description: row.description ?? undefined,
      iconKey: row.icon_key ?? undefined,
      active: row.is_active,
    };
  }
}
export class ServingMapper {
  static toDomain(row: ServingRow): Serving {
    if (!measurementUnits.includes(row.equivalent_unit as MeasurementUnit))
      throw new DataMappingError(row.id, 'Serving has an unsupported unit');
    return createServing({
      key: row.id,
      label: row.label,
      equivalentQuantity: Quantity.of(row.equivalent_value, row.equivalent_unit as MeasurementUnit),
      isDefault: row.is_default,
    });
  }
}
export class ProductImageMapper {
  static primaryReference(rows: readonly ProductImageRow[]): string | undefined {
    return [...rows].sort((a, b) => a.sort_order - b.sort_order).find((row) => row.is_primary)
      ?.storage_path;
  }
}
export class GlobalProductSummaryMapper {
  static toDomain(row: GlobalProductSummaryRecord): GlobalProductSummary {
    const profile = row.product_nutrition_profiles;
    const energy = row.product_nutrients[0];
    if (
      !profile ||
      !energy ||
      !measurementUnits.includes(profile.reference_unit as MeasurementUnit)
    )
      throw new DataMappingError(row.id, 'Global product summary is incomplete');
    const images = [...row.product_images].sort((a, b) => a.sort_order - b.sort_order);
    const primary = images.find((image) => image.is_primary) ?? images[0];
    const defaultServingRow = row.product_servings.find((serving) => serving.is_default);
    return {
      id: ProductId.create(row.id),
      name: row.name,
      brand: row.brands?.name,
      categoryId: CategoryId.create(row.category_id),
      categoryName: row.categories.name,
      categoryIconKey: row.categories.icon_key ?? undefined,
      imageReference: primary?.storage_path,
      iconKey: row.icon_key ?? row.categories.icon_key ?? undefined,
      colorHex: row.color_hex ?? undefined,
      referenceQuantity: Quantity.of(
        profile.reference_value,
        profile.reference_unit as MeasurementUnit,
      ),
      energyKcal: energy.amount,
      defaultServing: defaultServingRow ? ServingMapper.toDomain(defaultServingRow) : undefined,
      verificationStatus: row.verification_status === 'verified' ? 'verified' : 'unverified',
    };
  }
}
export class CustomProductSummaryMapper {
  static toDomain(row: CustomProductSummaryRecord): CustomProductSummary {
    const profile = row.product_nutrition_profiles,
      energy = row.product_nutrients[0];
    if (
      !profile ||
      !energy ||
      !measurementUnits.includes(profile.reference_unit as MeasurementUnit)
    )
      throw new DataMappingError(row.id, 'Custom product summary is incomplete');
    const images = [...row.product_images].sort((a, b) => a.sort_order - b.sort_order);
    return {
      id: ProductId.create(row.id),
      name: row.name,
      brand: row.custom_brand_name ?? undefined,
      categoryId: CategoryId.create(row.category_id),
      categoryName: row.categories.name,
      categoryIconKey: row.categories.icon_key ?? undefined,
      imageReference: (images.find((item) => item.is_primary) ?? images[0])?.storage_path,
      iconKey: row.icon_key ?? row.categories.icon_key ?? undefined,
      colorHex: row.color_hex ?? undefined,
      referenceQuantity: Quantity.of(
        profile.reference_value,
        profile.reference_unit as MeasurementUnit,
      ),
      energyKcal: energy.amount,
      updatedAt: row.updated_at,
    };
  }
}
export class AvailableProductMapper {
  static toDomain(row: AvailableProductRow): ProductSummary {
    if (!measurementUnits.includes(row.reference_unit as MeasurementUnit))
      throw new DataMappingError(row.product_id, 'Available product has an unsupported reference');
    const source = row.product_source === 'custom' ? 'custom' : 'global';
    return {
      reference: { productId: ProductId.create(row.product_id), source },
      name: row.product_name,
      brandName: row.brand_name ?? undefined,
      categoryId: CategoryId.create(row.product_category_id),
      categoryName: row.category_name,
      categoryIconKey: row.category_icon_key ?? undefined,
      primaryImagePath: row.primary_image_path ?? undefined,
      iconKey: row.product_icon_key ?? row.category_icon_key ?? undefined,
      colorHex: row.product_color_hex ?? undefined,
      energyKcal: row.energy_kcal,
      nutritionReference: Quantity.of(row.reference_value, row.reference_unit as MeasurementUnit),
      verificationStatus:
        source === 'global' && row.verification_status === 'verified'
          ? 'verified'
          : source === 'global'
            ? 'unverified'
            : undefined,
      updatedAt: row.product_updated_at,
    };
  }
}
export class NutritionProfileMapper {
  static toDomain(record: ProductRecord): NutritionProfile {
    if (!measurementUnits.includes(record.profile.reference_unit as MeasurementUnit))
      throw new DataMappingError(record.product.id, 'Profile has an unsupported reference unit');
    const nutrients = record.nutrients.map((row) => {
      if (!nutrientCodes.includes(row.nutrient_code as NutrientCode))
        throw new DataMappingError(record.product.id, 'Profile has an unsupported nutrient');
      const unit =
        row.nutrient_code === 'energyKcal'
          ? 'kilocalorie'
          : row.nutrient_code === 'sodium'
            ? 'milligram'
            : 'gram';
      if (!nutrientUnits.includes(unit))
        throw new DataMappingError(record.product.id, 'Profile has an unsupported nutrient unit');
      return NutrientValue.create(row.nutrient_code as NutrientCode, row.amount, unit);
    });
    return new NutritionProfile(
      Quantity.of(record.profile.reference_value, record.profile.reference_unit as MeasurementUnit),
      nutrients,
      record.profile.source_updated_at ?? undefined,
    );
  }
}
export class ProductMapper {
  static toDomain(record: ProductRecord): Product {
    try {
      const base = {
        id: ProductId.create(record.product.id),
        name: record.product.name,
        description: record.product.description ?? undefined,
        categoryId: CategoryId.create(record.product.category_id),
        brand: record.brand?.name ?? record.product.custom_brand_name ?? undefined,
        barcode: record.product.barcode ?? undefined,
        imageReference: ProductImageMapper.primaryReference(record.images),
        imageReferences: [...record.images]
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((image) => image.storage_path),
        iconKey: record.product.icon_key ?? undefined,
        colorHex: record.product.color_hex ?? undefined,
        nutritionProfile: NutritionProfileMapper.toDomain(record),
        servings: record.servings.map((serving) => ServingMapper.toDomain(serving)),
        active: record.product.is_active,
        createdAt: this.isoUtc(record.product.created_at, record.product.id),
        updatedAt: this.isoUtc(record.product.updated_at, record.product.id),
      };
      if (record.product.source === 'global') {
        if (
          record.product.owner_user_id !== null ||
          !['unverified', 'verified'].includes(record.product.verification_status)
        )
          throw new ValidationError(
            'INVALID_GLOBAL_ROW',
            'Global product persistence data is inconsistent',
          );
        return createGlobalProduct({
          ...base,
          source: 'global',
          verificationStatus: record.product.verification_status as 'unverified' | 'verified',
        });
      }
      if (record.product.source === 'custom' && record.product.owner_user_id) {
        return createCustomProduct({
          ...base,
          source: 'custom',
          ownerUserId: UserId.create(record.product.owner_user_id),
        });
      }
      throw new ValidationError(
        'INVALID_PRODUCT_SOURCE',
        'Product persistence discriminant is inconsistent',
      );
    } catch (error) {
      if (error instanceof DataMappingError) throw error;
      throw new DataMappingError(record.product.id, 'Product record violates the domain contract');
    }
  }
  private static isoUtc(value: string, productId: string): string {
    const parsed = new Date(value);
    if (!Number.isFinite(parsed.getTime()))
      throw new DataMappingError(productId, 'Product has an invalid timestamp');
    return parsed.toISOString();
  }
}
