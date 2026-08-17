import { NutrientCode } from '@core/catalog/entities/nutrition';
import { CustomProduct, CustomProductSummary } from '@core/catalog/entities/product';
import { Quantity } from '@core/common/types/quantity';

import {
  CustomProductDetailViewModel,
  CustomProductFormViewModel,
  CustomProductListItemViewModel,
} from '../models/custom-product.view-models';

const formatter = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const units: Readonly<Record<string, string>> = {
  milligram: 'mg',
  gram: 'g',
  kilogram: 'kg',
  milliliter: 'ml',
  liter: 'l',
  unit: 'unidad',
  serving: 'porción',
  kilocalorie: 'kcal',
};
const nutrientLabels: Readonly<Record<NutrientCode, string>> = {
  energyKcal: 'Energía',
  protein: 'Proteína',
  carbohydrates: 'Carbohidratos',
  fat: 'Grasas',
  fiber: 'Fibra',
  sugar: 'Azúcar',
  sodium: 'Sodio',
};
const amount = (quantity: Quantity) =>
  `${formatter.format(quantity.value)} ${units[quantity.unit]}`;

export class CustomProductViewModelMapper {
  static list(product: CustomProductSummary, imageUrl?: string): CustomProductListItemViewModel {
    return {
      id: product.id.value,
      name: product.name,
      brandName: product.brand,
      categoryName: product.categoryName,
      categoryIconKey: product.categoryIconKey,
      imageUrl,
      iconKey: product.iconKey,
      colorHex: product.colorHex,
      caloriesLabel: `${formatter.format(product.energyKcal)} kcal`,
      referenceLabel: `Por ${amount(product.referenceQuantity)}`,
    };
  }
  static detail(
    product: CustomProduct,
    categoryName: string,
    imageUrl?: string,
  ): CustomProductDetailViewModel {
    return {
      id: product.id.value,
      name: product.name,
      description: product.description,
      brandName: product.brand,
      categoryName,
      imageUrl,
      barcode: product.barcode,
      iconKey: product.iconKey,
      colorHex: product.colorHex,
      referenceLabel: `Por ${amount(product.nutritionProfile.referenceQuantity)}`,
      nutrients: product.nutritionProfile.nutrients.map((item) => ({
        label: nutrientLabels[item.code],
        value: `${formatter.format(item.value)} ${units[item.unit]}`,
      })),
      servings: product.servings.map((item) => ({
        label: item.label,
        equivalent: amount(item.equivalentQuantity),
        isDefault: item.isDefault,
      })),
      updatedAtLabel: new Intl.DateTimeFormat('es-CO', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(product.updatedAt)),
    };
  }
  static form(product: CustomProduct, imageUrl?: string): CustomProductFormViewModel {
    const nutrient = (code: NutrientCode) => product.nutritionProfile.get(code)?.value;
    return {
      id: product.id.value,
      name: product.name,
      description: product.description,
      categoryId: product.categoryId.value,
      customBrandName: product.brand,
      barcode: product.barcode,
      iconKey: product.iconKey,
      colorHex: product.colorHex,
      imageUrl,
      nutrition: {
        referenceValue: product.nutritionProfile.referenceQuantity.value,
        referenceUnit: product.nutritionProfile.referenceQuantity.unit,
        energyKcal: nutrient('energyKcal') ?? 0,
        protein: nutrient('protein'),
        carbohydrates: nutrient('carbohydrates'),
        fat: nutrient('fat'),
        fiber: nutrient('fiber'),
        sugar: nutrient('sugar'),
        sodium: nutrient('sodium'),
      },
      servings: product.servings.map((item) => ({
        label: item.label,
        value: item.equivalentQuantity.value,
        unit: item.equivalentQuantity.unit,
        isDefault: item.isDefault,
      })),
    };
  }
}
