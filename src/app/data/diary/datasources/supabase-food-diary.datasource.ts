import { Injectable, inject } from '@angular/core';

import {
  CreateFoodDiaryEntryCommand,
  UpdateFoodDiaryEntryCommand,
} from '@core/diary/repositories/food-log.repository';

import { SUPABASE_CLIENT, TypedSupabaseClient } from '../../supabase/client/supabase-client';
import { SupabaseErrorMapper } from '../../supabase/errors/supabase-error.mapper';
import { FoodDiaryEntryRecord } from '../dto/food-diary.dto';

@Injectable()
export class SupabaseFoodDiaryDatasource {
  private readonly client: TypedSupabaseClient = inject(SUPABASE_CLIENT);
  async getDay(date: string): Promise<readonly FoodDiaryEntryRecord[]> {
    const { data, error } = await this.client
      .from('food_diary_entries')
      .select('*,food_diary_entry_nutrients(*)')
      .eq('consumed_on', date)
      .order('created_at');
    if (error) throw SupabaseErrorMapper.map(error, 'get food diary day');
    return data;
  }
  async getEntry(id: string): Promise<FoodDiaryEntryRecord | undefined> {
    const { data, error } = await this.client
      .from('food_diary_entries')
      .select('*,food_diary_entry_nutrients(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw SupabaseErrorMapper.map(error, 'get food diary entry');
    return data ?? undefined;
  }
  async create(command: CreateFoodDiaryEntryCommand): Promise<string> {
    const quantity = command.quantity;
    const { data, error } = await this.client.rpc('create_food_diary_entry', {
      p_consumed_on: command.consumedOn,
      p_meal_type: command.mealType,
      p_product_id: command.productReference.productId.value,
      p_product_source: command.productReference.source,
      p_quantity: quantity.mode === 'referenceAmount' ? quantity.amount : quantity.count,
      p_quantity_mode: quantity.mode,
      ...(quantity.mode === 'servingCount' ? { p_selected_serving_id: quantity.servingId } : {}),
    });
    if (error) throw SupabaseErrorMapper.map(error, 'create food diary entry');
    return data;
  }
  async update(command: UpdateFoodDiaryEntryCommand): Promise<string> {
    const { data, error } = await this.client.rpc('update_food_diary_entry', {
      p_consumed_on: command.consumedOn,
      p_entry_id: command.entryId.value,
      p_meal_type: command.mealType,
      p_quantity: command.quantity,
    });
    if (error) throw SupabaseErrorMapper.map(error, 'update food diary entry');
    return data;
  }
  async delete(id: string): Promise<void> {
    const { error } = await this.client.rpc('delete_food_diary_entry', { p_entry_id: id });
    if (error) throw SupabaseErrorMapper.map(error, 'delete food diary entry');
  }
}
