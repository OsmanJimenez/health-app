import { Page } from '../../common/models/page';
import { CategoryId, ProductId, UserId } from '../../user/value-objects/ids';
import {
  Category,
  CustomProduct,
  Product,
  ProductDraft,
  ProductReference,
  ProductSource,
  GlobalProductSummary,
  ProductSummary,
  ProductSourceFilter,
  CustomProductSummary,
} from '../entities/product';

export interface ProductSearchCriteria {
  readonly query?: string;
  readonly categoryId?: CategoryId;
  readonly source?: ProductSource;
  readonly limit: number;
  readonly offset: number;
}
export interface AvailableProductSearchCriteria {
  readonly query?: string;
  readonly categoryId?: CategoryId;
  readonly source: ProductSourceFilter;
  readonly limit: number;
  readonly offset: number;
}
export interface ProductRepository {
  searchAvailable(
    userId: UserId,
    criteria: AvailableProductSearchCriteria,
  ): Promise<Page<ProductSummary>>;
  getByReference(reference: ProductReference): Promise<Product | undefined>;
  searchGlobal(criteria: ProductSearchCriteria): Promise<Page<GlobalProductSummary>>;
}
export interface CustomProductRepository {
  save(product: CustomProduct): Promise<CustomProduct>;
  update(product: CustomProduct): Promise<CustomProduct>;
  deactivate(id: ProductId, ownerUserId: UserId): Promise<void>;
  getById(id: ProductId, ownerUserId?: UserId): Promise<CustomProduct | undefined>;
  searchByOwner(
    ownerUserId: UserId,
    criteria: ProductSearchCriteria,
  ): Promise<Page<CustomProductSummary>>;
}

export interface CustomProductImageFile {
  readonly bytes: Blob;
  readonly mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  readonly extension: 'jpg' | 'png' | 'webp';
}
export abstract class CustomProductImageRepository {
  abstract save(userId: UserId, productId: ProductId, file: CustomProductImageFile): Promise<void>;
  abstract remove(userId: UserId, productId: ProductId): Promise<void>;
}
export interface CategoryRepository {
  listActive(): Promise<readonly Category[]>;
  getById(id: CategoryId): Promise<Category | undefined>;
}
export type CreateCustomProductInput = Omit<ProductDraft, 'active'> & { readonly active?: boolean };
