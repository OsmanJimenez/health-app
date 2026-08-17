import { Injectable, inject } from '@angular/core';

import { MealSectionsRepository } from '@core/diary/repositories/meal-sections.repository';

import { SUPABASE_CLIENT, TypedSupabaseClient } from '../../supabase/client/supabase-client';
import { SupabaseErrorMapper } from '../../supabase/errors/supabase-error.mapper';
@Injectable()
export class SupabaseMealSectionsRepository extends MealSectionsRepository {
  private readonly client: TypedSupabaseClient = inject(SUPABASE_CLIENT);
  async list() {
    const { data, error } = await this.client
      .from('meal_sections')
      .select('*')
      .order('sort_order')
      .order('created_at');
    if (error) throw SupabaseErrorMapper.map(error, 'list meal sections');
    return data.map((row) => ({
      id: row.id,
      mealType: `custom:${row.id}`,
      name: row.name,
      sortOrder: row.sort_order,
      active: row.is_active,
    }));
  }
  async save(input: {
    readonly id?: string;
    readonly name: string;
    readonly sortOrder: number;
    readonly active: boolean;
  }) {
    const { data, error } = await this.client.rpc('save_meal_section', {
      p_id: input.id ?? crypto.randomUUID(),
      p_name: input.name,
      p_sort_order: input.sortOrder,
      p_active: input.active,
    });
    if (error) throw SupabaseErrorMapper.map(error, 'save meal section');
    return data;
  }
}
