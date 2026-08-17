import { Injectable, inject } from '@angular/core';

import { ProductReference, ProductSummary } from '@core/catalog/entities/product';
import {
  SavedProductList,
  SavedProductsRepository,
} from '@core/saved-products/repositories/saved-products.repository';

import { SUPABASE_CLIENT, TypedSupabaseClient } from '../supabase/client/supabase-client';
import { AvailableProductRow } from '../supabase/dto/catalog.dto';
import { SupabaseErrorMapper } from '../supabase/errors/supabase-error.mapper';
import { AvailableProductMapper } from '../supabase/mappers/catalog.mappers';
import { Database } from '../supabase/types/database.types';

type SavedRow = Database['public']['Functions']['list_saved_products']['Returns'][number];

@Injectable()
export class SupabaseSavedProductsRepository extends SavedProductsRepository {
  private readonly client: TypedSupabaseClient = inject(SUPABASE_CLIENT);
  async list(kind: SavedProductList): Promise<readonly ProductSummary[]> {
    const { data, error } = await this.client.rpc('list_saved_products', {
      p_kind: kind,
      p_limit: 50,
    });
    if (error) throw SupabaseErrorMapper.map(error, `list ${kind}`);
    return data.map((row: SavedRow) => AvailableProductMapper.toDomain(row as AvailableProductRow));
  }
  async setFavorite(reference: ProductReference, favorite: boolean): Promise<void> {
    const { error } = await this.client.rpc('set_product_favorite', {
      p_product_id: reference.productId.value,
      p_product_source: reference.source,
      p_favorite: favorite,
    });
    if (error) throw SupabaseErrorMapper.map(error, 'set favorite product');
  }
  async isFavorite(reference: ProductReference): Promise<boolean> {
    const { count, error } = await this.client
      .from('favorite_products')
      .select('*', { count: 'exact', head: true })
      .eq('product_id', reference.productId.value)
      .eq('product_source', reference.source);
    if (error) throw SupabaseErrorMapper.map(error, 'check favorite product');
    return (count ?? 0) > 0;
  }
}
