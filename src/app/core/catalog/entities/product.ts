import { ValidationError } from '../../common/errors/validation.error';
import { validateIsoUtc } from '../../common/types/date-utils';
import { Quantity } from '../../common/types/quantity';
import { CategoryId, ProductId, UserId } from '../../user/value-objects/ids';
import {
  DuplicateServingLabelError,
  InvalidBarcodeError,
  InvalidCustomBrandError,
  InvalidCustomProductNameError,
  InvalidServingError,
} from '../errors/custom-product.errors';

import { NutritionProfile } from './nutrition';

export type ProductSource = 'global' | 'custom';
export type ProductSourceFilter = 'all' | ProductSource;
export type VerificationStatus = 'unverified' | 'verified';

export interface Serving {
  readonly key: string;
  readonly label: string;
  readonly equivalentQuantity: Quantity;
  readonly isDefault: boolean;
}

export function createServing(input: Serving): Serving {
  if (!input.key.trim() || !input.label.trim()) {
    throw new InvalidServingError();
  }
  return { ...input, key: input.key.trim(), label: input.label.trim() };
}

interface BaseProduct {
  readonly id: ProductId;
  readonly name: string;
  readonly description?: string;
  readonly categoryId: CategoryId;
  readonly brand?: string;
  readonly barcode?: string;
  readonly imageReference?: string;
  readonly imageReferences?: readonly string[];
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly nutritionProfile: NutritionProfile;
  readonly servings: readonly Serving[];
  readonly active: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}
export interface GlobalProduct extends BaseProduct {
  readonly source: 'global';
  readonly verificationStatus: VerificationStatus;
}
export interface CustomProduct extends BaseProduct {
  readonly source: 'custom';
  readonly ownerUserId: UserId;
}
export type Product = GlobalProduct | CustomProduct;
export interface ProductReference {
  readonly productId: ProductId;
  readonly source: ProductSource;
}
export type ProductDraft = Omit<BaseProduct, 'id' | 'createdAt' | 'updatedAt'>;

function validatedBase<T extends BaseProduct>(product: T): T {
  const name = product.name.trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 120) throw new InvalidCustomProductNameError();
  if (product.description && product.description.length > 500)
    throw new ValidationError('INVALID_PRODUCT_DESCRIPTION', 'Product description is too long');
  if (product.brand && product.brand.trim().length > 100) throw new InvalidCustomBrandError();
  if (product.barcode && !/^\d{8,14}$/.test(product.barcode)) throw new InvalidBarcodeError();
  if (product.servings.filter((item) => item.isDefault).length > 1) {
    throw new ValidationError(
      'MULTIPLE_DEFAULT_SERVINGS',
      'A product can have only one default serving',
    );
  }
  const labels = product.servings.map((item) =>
    item.label.trim().replace(/\s+/g, ' ').toLowerCase(),
  );
  if (new Set(labels).size !== labels.length) throw new DuplicateServingLabelError();
  validateIsoUtc(product.createdAt);
  validateIsoUtc(product.updatedAt);
  return {
    ...product,
    name,
    brand: product.brand?.trim() || undefined,
    description: product.description?.trim() || undefined,
    servings: product.servings.map(createServing),
  };
}

export function createGlobalProduct(
  product: GlobalProduct & { readonly ownerUserId?: never },
): GlobalProduct {
  if ('ownerUserId' in product) {
    throw new ValidationError('GLOBAL_PRODUCT_OWNER', 'A global product cannot have an owner');
  }
  return validatedBase(product);
}
export function createCustomProduct(product: CustomProduct): CustomProduct {
  if (!product.ownerUserId) {
    throw new ValidationError(
      'CUSTOM_PRODUCT_OWNER_REQUIRED',
      'A custom product requires an owner',
    );
  }
  return validatedBase(product);
}

export interface Category {
  readonly id: CategoryId;
  readonly name: string;
  readonly description?: string;
  readonly iconKey?: string;
  readonly active: boolean;
  readonly parentCategoryId?: CategoryId;
}

export interface GlobalProductSummary {
  readonly id: ProductId;
  readonly name: string;
  readonly brand?: string;
  readonly categoryId: CategoryId;
  readonly categoryName: string;
  readonly categoryIconKey?: string;
  readonly imageReference?: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly referenceQuantity: Quantity;
  readonly energyKcal: number;
  readonly defaultServing?: Serving;
  readonly verificationStatus: VerificationStatus;
}
export interface CustomProductSummary {
  readonly id: ProductId;
  readonly name: string;
  readonly brand?: string;
  readonly categoryId: CategoryId;
  readonly categoryName: string;
  readonly categoryIconKey?: string;
  readonly imageReference?: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly referenceQuantity: Quantity;
  readonly energyKcal: number;
  readonly updatedAt: string;
}
export interface ProductSummary {
  readonly reference: ProductReference;
  readonly name: string;
  readonly brandName?: string;
  readonly categoryId: CategoryId;
  readonly categoryName: string;
  readonly categoryIconKey?: string;
  readonly primaryImagePath?: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly energyKcal: number;
  readonly nutritionReference: Quantity;
  readonly verificationStatus?: VerificationStatus;
  readonly updatedAt: string;
}
