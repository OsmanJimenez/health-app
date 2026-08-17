import { ProductSummary } from '@core/catalog/entities/product';

import { AvailableProductListItemViewModel } from '../models/available-product.view-models';

const number = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const units: Readonly<Record<string, string>> = {
  milligram: 'mg',
  gram: 'g',
  kilogram: 'kg',
  milliliter: 'ml',
  liter: 'l',
  unit: 'unidad',
  serving: 'porción',
};
export class AvailableProductListItemViewModelMapper {
  static map(product: ProductSummary, imageUrl?: string): AvailableProductListItemViewModel {
    const source = product.reference.source,
      id = product.reference.productId.value,
      global = source === 'global';
    return {
      key: `${source}:${id}`,
      id,
      source,
      name: product.name,
      brandName: product.brandName,
      categoryName: product.categoryName,
      imageUrl,
      iconKey: product.iconKey,
      colorHex: product.colorHex,
      caloriesLabel: `${number.format(product.energyKcal)} kcal`,
      referenceLabel: `Por ${number.format(product.nutritionReference.value)} ${units[product.nutritionReference.unit]}`,
      sourceLabel: global ? 'Global' : 'Personal',
      isVerified: global ? product.verificationStatus === 'verified' : undefined,
      verificationLabel: global
        ? product.verificationStatus === 'verified'
          ? 'Verificado'
          : 'Sin verificar'
        : undefined,
      detailRoute: global ? `/app/products/catalog/product/${id}` : `/app/products/mine/${id}`,
    };
  }
}
