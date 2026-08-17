import { ProductReference } from '../../catalog/entities/product';
import {
  SavedProductList,
  SavedProductsRepository,
} from '../repositories/saved-products.repository';

export class GetSavedProductsUseCase {
  constructor(private readonly repository: SavedProductsRepository) {}
  execute(kind: SavedProductList) {
    return this.repository.list(kind);
  }
}
export class SetFavoriteProductUseCase {
  constructor(private readonly repository: SavedProductsRepository) {}
  execute(reference: ProductReference, favorite: boolean): Promise<void> {
    return this.repository.setFavorite(reference, favorite);
  }
}
export class IsFavoriteProductUseCase {
  constructor(private readonly repository: SavedProductsRepository) {}
  execute(reference: ProductReference): Promise<boolean> {
    return this.repository.isFavorite(reference);
  }
}
