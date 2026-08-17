import { Injectable, inject } from '@angular/core';

import { Category, CustomProduct, Product, ProductReference } from '@core/catalog/entities/product';
import {
  CategoryRepository,
  AvailableProductSearchCriteria,
  CustomProductRepository,
  ProductRepository,
  ProductSearchCriteria,
} from '@core/catalog/repositories/product.repositories';
import { CategoryId, ProductId, UserId } from '@core/user/value-objects/ids';

import { SupabaseCategoryDatasource } from '../datasources/supabase-category.datasource';
import {
  CreateCustomProductCommand,
  SupabaseProductDatasource,
} from '../datasources/supabase-product.datasource';
import {
  CategoryMapper,
  AvailableProductMapper,
  CustomProductSummaryMapper,
  GlobalProductSummaryMapper,
  ProductMapper,
} from '../mappers/catalog.mappers';
import { Json } from '../types/database.types';

@Injectable()
export class SupabaseCategoryRepository implements CategoryRepository {
  private readonly datasource = inject(SupabaseCategoryDatasource);
  async listActive(): Promise<readonly Category[]> {
    return (await this.datasource.listActive()).map((row) => CategoryMapper.toDomain(row));
  }
  async getById(id: CategoryId): Promise<Category | undefined> {
    const row = await this.datasource.getById(id.value);
    return row ? CategoryMapper.toDomain(row) : undefined;
  }
}
@Injectable()
export class SupabaseProductRepository implements ProductRepository {
  private readonly datasource = inject(SupabaseProductDatasource);
  async searchAvailable(_userId: UserId, criteria: AvailableProductSearchCriteria) {
    const rows = await this.datasource.searchAvailable(criteria);
    return {
      items: rows.slice(0, criteria.limit).map((row) => AvailableProductMapper.toDomain(row)),
      offset: criteria.offset,
      limit: criteria.limit,
      hasMore: rows.length > criteria.limit,
    };
  }
  async getByReference(reference: ProductReference): Promise<Product | undefined> {
    const record = await this.datasource.getById(reference.productId.value, reference.source);
    return record ? ProductMapper.toDomain(record) : undefined;
  }
  async searchGlobal(criteria: ProductSearchCriteria) {
    const records = await this.datasource.searchGlobalSummary(criteria);
    const hasMore = records.length > criteria.limit;
    return {
      items: records
        .slice(0, criteria.limit)
        .map((record) => GlobalProductSummaryMapper.toDomain(record)),
      offset: criteria.offset,
      limit: criteria.limit,
      hasMore,
    };
  }
}
@Injectable()
export class SupabaseCustomProductRepository implements CustomProductRepository {
  private readonly datasource = inject(SupabaseProductDatasource);
  async save(product: CustomProduct): Promise<CustomProduct> {
    const record = await this.datasource.create(this.toCommand(product));
    return this.assertCustom(ProductMapper.toDomain(record));
  }
  async update(product: CustomProduct): Promise<CustomProduct> {
    const record = await this.datasource.update(product.id.value, this.toCommand(product));
    return this.assertCustom(ProductMapper.toDomain(record));
  }
  deactivate(id: ProductId, ownerUserId: UserId): Promise<void> {
    void ownerUserId;
    return this.datasource.deactivate(id.value);
  }
  async getById(id: ProductId, ownerUserId?: UserId): Promise<CustomProduct | undefined> {
    const record = ownerUserId
      ? await this.datasource.getCustomById(id.value, ownerUserId.value)
      : await this.datasource.getById(id.value, 'custom');
    return record ? this.assertCustom(ProductMapper.toDomain(record)) : undefined;
  }
  async searchByOwner(ownerUserId: UserId, criteria: ProductSearchCriteria) {
    const records = await this.datasource.searchCustomSummary(ownerUserId.value, criteria);
    return {
      items: records
        .slice(0, criteria.limit)
        .map((record) => CustomProductSummaryMapper.toDomain(record)),
      offset: criteria.offset,
      limit: criteria.limit,
      hasMore: records.length > criteria.limit,
    };
  }
  private toCommand(product: CustomProduct): CreateCustomProductCommand {
    const nutrients: Json = product.nutritionProfile.nutrients.map((item) => ({
      code: item.code,
      amount: item.value,
    }));
    const servings: Json = product.servings.map((item) => ({
      label: item.label,
      value: item.equivalentQuantity.value,
      unit: item.equivalentQuantity.unit,
      isDefault: item.isDefault,
    }));
    return {
      name: product.name,
      description: product.description,
      categoryId: product.categoryId.value,
      barcode: product.barcode,
      referenceValue: product.nutritionProfile.referenceQuantity.value,
      referenceUnit: product.nutritionProfile.referenceQuantity.unit,
      customBrandName: product.brand,
      iconKey: product.iconKey,
      colorHex: product.colorHex,
      nutrients,
      servings,
    };
  }
  private assertCustom(product: Product): CustomProduct {
    if (product.source !== 'custom') throw new Error('Expected a custom product');
    return product;
  }
}
