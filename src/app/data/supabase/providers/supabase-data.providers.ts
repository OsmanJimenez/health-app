import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';
import {
  CategoryRepository,
  CustomProductRepository,
  ProductRepository,
  CustomProductImageRepository,
} from '@core/catalog/repositories/product.repositories';
import {
  GetCategoriesUseCase,
  GetProductByReferenceUseCase,
  SearchGlobalProductsUseCase,
  SearchAvailableProductsUseCase,
  RecommendProductsUseCase,
  SearchCustomProductsUseCase,
  GetCustomProductByIdUseCase,
  CreateCustomProductUseCase,
  UpdateCustomProductUseCase,
  DeactivateCustomProductUseCase,
} from '@core/catalog/use-cases/product.use-cases';
import { Clock } from '@core/common/contracts/clock';
import { IdGenerator } from '@core/common/contracts/id-generator';

import { createSupabaseClient, SUPABASE_CLIENT } from '../client/supabase-client';
import { SUPABASE_CONFIG, SupabaseConfig } from '../config/supabase.config';
import { SupabaseCategoryDatasource } from '../datasources/supabase-category.datasource';
import { SupabaseProductDatasource } from '../datasources/supabase-product.datasource';
import {
  SupabaseCategoryRepository,
  SupabaseCustomProductRepository,
  SupabaseProductRepository,
} from '../repositories/supabase-catalog.repositories';
import { SupabaseCustomProductImageRepository } from '../storage/supabase-custom-product-image.repository';
import { SupabaseProductImageUrlResolver } from '../storage/supabase-product-image-url.resolver';

export const PRODUCT_REPOSITORY = new InjectionToken<ProductRepository>('PRODUCT_REPOSITORY');
export const CUSTOM_PRODUCT_REPOSITORY = new InjectionToken<CustomProductRepository>(
  'CUSTOM_PRODUCT_REPOSITORY',
);
export const CATEGORY_REPOSITORY = new InjectionToken<CategoryRepository>('CATEGORY_REPOSITORY');

class BrowserIdGenerator implements IdGenerator {
  generate(): string {
    return crypto.randomUUID();
  }
}
class SystemClock implements Clock {
  now(): string {
    return new Date().toISOString();
  }
}

export function provideSupabaseData(config: SupabaseConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: SUPABASE_CONFIG, useValue: config },
    { provide: SUPABASE_CLIENT, useFactory: createSupabaseClient, deps: [SUPABASE_CONFIG] },
    SupabaseCategoryDatasource,
    SupabaseProductDatasource,
    SupabaseCategoryRepository,
    SupabaseProductRepository,
    SupabaseCustomProductRepository,
    SupabaseProductImageUrlResolver,
    SupabaseCustomProductImageRepository,
    BrowserIdGenerator,
    SystemClock,
    { provide: CATEGORY_REPOSITORY, useExisting: SupabaseCategoryRepository },
    { provide: PRODUCT_REPOSITORY, useExisting: SupabaseProductRepository },
    { provide: CUSTOM_PRODUCT_REPOSITORY, useExisting: SupabaseCustomProductRepository },
    { provide: ProductImageUrlResolver, useExisting: SupabaseProductImageUrlResolver },
    { provide: CustomProductImageRepository, useExisting: SupabaseCustomProductImageRepository },
    {
      provide: SearchAvailableProductsUseCase,
      useFactory: (repository: SupabaseProductRepository) =>
        new SearchAvailableProductsUseCase(repository),
      deps: [SupabaseProductRepository],
    },
    {
      provide: RecommendProductsUseCase,
      useFactory: (repository: SupabaseProductRepository) =>
        new RecommendProductsUseCase(repository),
      deps: [SupabaseProductRepository],
    },
    {
      provide: SearchGlobalProductsUseCase,
      useFactory: (repository: SupabaseProductRepository) =>
        new SearchGlobalProductsUseCase(repository),
      deps: [SupabaseProductRepository],
    },
    {
      provide: SearchCustomProductsUseCase,
      useFactory: (repository: SupabaseCustomProductRepository) =>
        new SearchCustomProductsUseCase(repository),
      deps: [SupabaseCustomProductRepository],
    },
    {
      provide: GetCustomProductByIdUseCase,
      useFactory: (repository: SupabaseCustomProductRepository) =>
        new GetCustomProductByIdUseCase(repository),
      deps: [SupabaseCustomProductRepository],
    },
    {
      provide: CreateCustomProductUseCase,
      useFactory: (
        repository: SupabaseCustomProductRepository,
        ids: BrowserIdGenerator,
        clock: SystemClock,
      ) => new CreateCustomProductUseCase(repository, ids, clock),
      deps: [SupabaseCustomProductRepository, BrowserIdGenerator, SystemClock],
    },
    {
      provide: UpdateCustomProductUseCase,
      useFactory: (repository: SupabaseCustomProductRepository, clock: SystemClock) =>
        new UpdateCustomProductUseCase(repository, clock),
      deps: [SupabaseCustomProductRepository, SystemClock],
    },
    {
      provide: DeactivateCustomProductUseCase,
      useFactory: (repository: SupabaseCustomProductRepository) =>
        new DeactivateCustomProductUseCase(repository),
      deps: [SupabaseCustomProductRepository],
    },
    {
      provide: GetProductByReferenceUseCase,
      useFactory: (repository: SupabaseProductRepository) =>
        new GetProductByReferenceUseCase(repository),
      deps: [SupabaseProductRepository],
    },
    {
      provide: GetCategoriesUseCase,
      useFactory: (repository: SupabaseCategoryRepository) => new GetCategoriesUseCase(repository),
      deps: [SupabaseCategoryRepository],
    },
  ]);
}
