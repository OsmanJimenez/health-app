import { NutrientCode } from '@core/catalog/entities/nutrition';
import { GlobalProduct, GlobalProductSummary } from '@core/catalog/entities/product';
import { Quantity } from '@core/common/types/quantity';

import {
  GlobalProductDetailViewModel,
  GlobalProductListItemViewModel,
} from '../models/catalog.view-models';

const number = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const units: Readonly<Record<string, string>> = {
  gram: 'g',
  milligram: 'mg',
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
const quantity = (value: Quantity): string => `${number.format(value.value)} ${units[value.unit]}`;

export class CatalogViewModelMapper {
  static list(product: GlobalProductSummary, imageUrl?: string): GlobalProductListItemViewModel {
    return {
      id: product.id.value,
      name: product.name,
      brandName: product.brand,
      categoryName: product.categoryName,
      categoryIconKey: product.categoryIconKey,
      imageUrl,
      iconKey: product.iconKey,
      colorHex: product.colorHex,
      caloriesLabel: `${number.format(product.energyKcal)} kcal`,
      referenceLabel: `Por ${quantity(product.referenceQuantity)}`,
      verificationLabel: product.verificationStatus === 'verified' ? 'Verificado' : 'Sin verificar',
      isVerified: product.verificationStatus === 'verified',
    };
  }

  static detail(
    product: GlobalProduct,
    categoryName: string,
    imageUrls: readonly string[],
  ): GlobalProductDetailViewModel {
    const verified = product.verificationStatus === 'verified';
    return {
      id: product.id.value,
      name: product.name,
      description: product.description,
      brandName: product.brand,
      categoryName,
      barcode: product.barcode,
      primaryImageUrl: imageUrls[0],
      additionalImageUrls: imageUrls.slice(1),
      iconKey: product.iconKey,
      colorHex: product.colorHex,
      referenceLabel: `Por ${quantity(product.nutritionProfile.referenceQuantity)}`,
      nutrients: product.nutritionProfile.nutrients.map((item) => ({
        label: nutrientLabels[item.code],
        value: `${number.format(item.value)} ${units[item.unit]}`,
      })),
      servings: product.servings.map((serving) => ({
        label: serving.label,
        equivalentLabel: quantity(serving.equivalentQuantity),
        isDefault: serving.isDefault,
      })),
      verificationLabel: verified ? 'Información verificada' : 'Información sin verificar',
      verificationDescription: verified
        ? 'La información de este producto fue revisada.'
        : 'Los datos pueden estar incompletos o requerir revisión.',
      updatedAtLabel: new Intl.DateTimeFormat('es-CO', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(product.nutritionProfile.updatedAt ?? product.updatedAt)),
    };
  }
}
