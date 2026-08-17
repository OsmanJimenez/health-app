import { Injectable, inject } from '@angular/core';

import { SUPABASE_CLIENT, TypedSupabaseClient } from '../client/supabase-client';
import { CategoryRow } from '../dto/catalog.dto';
import { SupabaseErrorMapper } from '../errors/supabase-error.mapper';

@Injectable()
export class SupabaseCategoryDatasource {
  private readonly client: TypedSupabaseClient = inject(SUPABASE_CLIENT);
  async listActive(): Promise<readonly CategoryRow[]> {
    const { data, error } = await this.client
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('normalized_name');
    if (error) throw SupabaseErrorMapper.map(error, 'list categories');
    return data;
  }
  async getById(id: string): Promise<CategoryRow | undefined> {
    const { data, error } = await this.client
      .from('categories')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw SupabaseErrorMapper.map(error, 'get category');
    return data ?? undefined;
  }
}
