import { Provider } from '@angular/core';

import { SavedProductsRepository } from '@core/saved-products/repositories/saved-products.repository';
import {
  GetSavedProductsUseCase,
  IsFavoriteProductUseCase,
  SetFavoriteProductUseCase,
} from '@core/saved-products/use-cases/saved-products.use-cases';

import { SupabaseSavedProductsRepository } from './saved-products.data';

export function provideSavedProductsData(): Provider[] {
  return [
    SupabaseSavedProductsRepository,
    { provide: SavedProductsRepository, useExisting: SupabaseSavedProductsRepository },
    {
      provide: GetSavedProductsUseCase,
      useFactory: (repo: SavedProductsRepository) => new GetSavedProductsUseCase(repo),
      deps: [SavedProductsRepository],
    },
    {
      provide: SetFavoriteProductUseCase,
      useFactory: (repo: SavedProductsRepository) => new SetFavoriteProductUseCase(repo),
      deps: [SavedProductsRepository],
    },
    {
      provide: IsFavoriteProductUseCase,
      useFactory: (repo: SavedProductsRepository) => new IsFavoriteProductUseCase(repo),
      deps: [SavedProductsRepository],
    },
  ];
}
