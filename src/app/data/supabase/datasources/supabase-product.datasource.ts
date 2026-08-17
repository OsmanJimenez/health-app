import { Injectable, inject } from '@angular/core';

import {
  AvailableProductSearchCriteria,
  ProductSearchCriteria,
} from '@core/catalog/repositories/product.repositories';

import { SUPABASE_CLIENT, TypedSupabaseClient } from '../client/supabase-client';
import {
  AvailableProductRow,
  CustomProductSummaryRecord,
  GlobalProductSummaryRecord,
  ProductRecord,
  ProductRow,
} from '../dto/catalog.dto';
import { SupabaseErrorMapper } from '../errors/supabase-error.mapper';
import { Json } from '../types/database.types';

export interface CreateCustomProductCommand {
  readonly name: string;
  readonly description?: string;
  readonly categoryId: string;
  readonly customBrandName?: string;
  readonly barcode?: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly referenceValue: number;
  readonly referenceUnit: string;
  readonly nutrients: Json;
  readonly servings: Json;
}
@Injectable()
export class SupabaseProductDatasource {
  private readonly client: TypedSupabaseClient = inject(SUPABASE_CLIENT);
  async searchGlobalSummary(
    criteria: ProductSearchCriteria,
  ): Promise<readonly GlobalProductSummaryRecord[]> {
    let query = this.client
      .from('products')
      .select(
        'id,name,category_id,verification_status,icon_key,color_hex,brands(name),categories(name,icon_key),product_nutrition_profiles(reference_value,reference_unit),product_nutrients!inner(nutrient_code,amount),product_servings(id,product_id,label,equivalent_value,equivalent_unit,is_default,created_at,updated_at),product_images(id,product_id,storage_path,alt_text,is_primary,sort_order,created_at,updated_at)',
      )
      .eq('source', 'global')
      .eq('is_active', true)
      .eq('product_nutrients.nutrient_code', 'energyKcal')
      .order('normalized_name')
      .order('id')
      .range(criteria.offset, criteria.offset + criteria.limit);
    if (criteria.categoryId) query = query.eq('category_id', criteria.categoryId.value);
    if (criteria.query)
      query = query.ilike('normalized_name', `%${this.escapeLike(criteria.query)}%`);
    const { data, error } = await query;
    if (error) throw SupabaseErrorMapper.map(error, 'search global products');
    return data;
  }
  async searchCustomSummary(
    ownerId: string,
    criteria: ProductSearchCriteria,
  ): Promise<readonly CustomProductSummaryRecord[]> {
    let query = this.client
      .from('products')
      .select(
        'id,name,category_id,custom_brand_name,updated_at,icon_key,color_hex,categories(name,icon_key),product_nutrition_profiles(reference_value,reference_unit),product_nutrients!inner(nutrient_code,amount),product_images(id,product_id,storage_path,alt_text,is_primary,sort_order,created_at,updated_at)',
      )
      .eq('source', 'custom')
      .eq('owner_user_id', ownerId)
      .eq('is_active', true)
      .eq('product_nutrients.nutrient_code', 'energyKcal')
      .order('normalized_name')
      .order('id')
      .range(criteria.offset, criteria.offset + criteria.limit);
    if (criteria.categoryId) query = query.eq('category_id', criteria.categoryId.value);
    if (criteria.query)
      query = query.ilike('normalized_name', `%${this.escapeLike(criteria.query)}%`);
    const { data, error } = await query;
    if (error) throw SupabaseErrorMapper.map(error, 'search custom products');
    return data;
  }
  async search(
    criteria: ProductSearchCriteria,
    ownerId?: string,
  ): Promise<readonly ProductRecord[]> {
    let query = this.client
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('normalized_name')
      .range(criteria.offset, criteria.offset + criteria.limit - 1);
    if (criteria.source) query = query.eq('source', criteria.source);
    if (criteria.categoryId) query = query.eq('category_id', criteria.categoryId.value);
    if (criteria.query)
      query = query.ilike('normalized_name', `%${this.escapeLike(criteria.query)}%`);
    if (ownerId) query = query.eq('owner_user_id', ownerId);
    const { data, error } = await query;
    if (error) throw SupabaseErrorMapper.map(error, 'search products');
    return Promise.all(data.map((row) => this.loadRecord(row)));
  }
  async getById(id: string, source?: string): Promise<ProductRecord | undefined> {
    if (source) {
      const { data, error } = await this.client.rpc('get_product_for_diary', {
        p_product_id: id,
        p_product_source: source,
      });
      if (error) {
        if (error.code === 'P0002') return undefined;
        throw SupabaseErrorMapper.map(error, 'get available product detail');
      }
      return data as unknown as ProductRecord;
    }
    const query = this.client.from('products').select('*').eq('id', id).eq('is_active', true);
    const { data, error } = await query.maybeSingle();
    if (error) throw SupabaseErrorMapper.map(error, 'get product');
    return data ? this.loadRecord(data) : undefined;
  }
  async getCustomById(id: string, ownerId: string): Promise<ProductRecord | undefined> {
    const { data, error } = await this.client
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('source', 'custom')
      .eq('owner_user_id', ownerId)
      .eq('is_active', true)
      .maybeSingle();
    if (error) throw SupabaseErrorMapper.map(error, 'get custom product');
    return data ? this.loadRecord(data) : undefined;
  }
  async create(command: CreateCustomProductCommand): Promise<ProductRecord> {
    const { data, error } = await this.client.rpc('create_custom_product', {
      p_name: command.name,
      p_description: command.description ?? '',
      p_category_id: command.categoryId,
      p_custom_brand_name: command.customBrandName ?? '',
      p_barcode: command.barcode ?? '',
      p_reference_value: command.referenceValue,
      p_reference_unit: command.referenceUnit,
      p_nutrients: command.nutrients,
      p_servings: command.servings,
    });
    if (error) throw SupabaseErrorMapper.map(error, 'create custom product');
    await this.setCustomVisual(data, command);
    const created = await this.getById(data, 'custom');
    if (!created) throw new Error('Created custom product could not be loaded');
    return created;
  }
  async update(id: string, command: CreateCustomProductCommand): Promise<ProductRecord> {
    const { error } = await this.client.rpc('update_custom_product', {
      p_product_id: id,
      p_name: command.name,
      p_description: command.description ?? '',
      p_category_id: command.categoryId,
      p_custom_brand_name: command.customBrandName ?? '',
      p_barcode: command.barcode ?? '',
      p_reference_value: command.referenceValue,
      p_reference_unit: command.referenceUnit,
      p_nutrients: command.nutrients,
      p_servings: command.servings,
    });
    if (error) throw SupabaseErrorMapper.map(error, 'update custom product');
    await this.setCustomVisual(id, command);
    const updated = await this.getById(id, 'custom');
    if (!updated) throw new Error('Updated product could not be loaded');
    return updated;
  }
  async deactivate(id: string): Promise<void> {
    const { error } = await this.client.rpc('deactivate_custom_product', { p_product_id: id });
    if (error) throw SupabaseErrorMapper.map(error, 'deactivate custom product');
  }
  private async setCustomVisual(id: string, command: CreateCustomProductCommand): Promise<void> {
    const { error } = await this.client.rpc('set_custom_product_visual', {
      p_product_id: id,
      p_icon_key: command.iconKey ?? 'utensils',
      p_color_hex: command.colorHex ?? '#5F6F52',
    });
    if (error) throw SupabaseErrorMapper.map(error, 'set custom product visual');
  }
  private async loadRecord(product: ProductRow): Promise<ProductRecord> {
    const [profileResult, nutrientsResult, servingsResult, imagesResult, brandResult] =
      await Promise.all([
        this.client
          .from('product_nutrition_profiles')
          .select('*')
          .eq('product_id', product.id)
          .single(),
        this.client.from('product_nutrients').select('*').eq('product_id', product.id),
        this.client
          .from('product_servings')
          .select('*')
          .eq('product_id', product.id)
          .order('created_at'),
        this.client
          .from('product_images')
          .select('*')
          .eq('product_id', product.id)
          .order('sort_order'),
        product.brand_id
          ? this.client.from('brands').select('*').eq('id', product.brand_id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);
    const failure = [
      profileResult,
      nutrientsResult,
      servingsResult,
      imagesResult,
      brandResult,
    ].find((result) => result.error)?.error;
    if (failure) throw SupabaseErrorMapper.map(failure, 'load product relations');
    if (!profileResult.data) throw new Error(`Product ${product.id} has no nutrition profile`);
    return {
      product,
      profile: profileResult.data,
      nutrients: nutrientsResult.data ?? [],
      servings: servingsResult.data ?? [],
      images: imagesResult.data ?? [],
      brand: brandResult.data ?? undefined,
    };
  }
  private escapeLike(value: string): string {
    return value.replace(/[\\%_]/g, (character) => `\\${character}`);
  }
  async searchAvailable(
    criteria: AvailableProductSearchCriteria,
  ): Promise<readonly AvailableProductRow[]> {
    const { data, error } = await this.client.rpc('search_available_products', {
      search_query: criteria.query ?? '',
      ...(criteria.categoryId ? { category_id: criteria.categoryId.value } : {}),
      source_filter: criteria.source,
      result_limit: criteria.limit + 1,
      result_offset: criteria.offset,
    });
    if (error) throw SupabaseErrorMapper.map(error, 'search available products');
    return data;
  }
}
