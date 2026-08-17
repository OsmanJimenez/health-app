import { ProductReference, ProductSummary } from '../../catalog/entities/product';

export type SavedProductList = 'favorites' | 'recent';

export abstract class SavedProductsRepository {
  abstract list(kind: SavedProductList): Promise<readonly ProductSummary[]>;
  abstract setFavorite(reference: ProductReference, favorite: boolean): Promise<void>;
  abstract isFavorite(reference: ProductReference): Promise<boolean>;
}
