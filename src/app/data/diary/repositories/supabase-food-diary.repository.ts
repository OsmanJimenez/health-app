import { Injectable, inject } from '@angular/core';

import { LocalDate } from '@core/common/types/date-utils';
import {
  FoodDiaryRepository,
  CreateFoodDiaryEntryCommand,
  UpdateFoodDiaryEntryCommand,
} from '@core/diary/repositories/food-log.repository';
import { FoodDiaryEntryId } from '@core/user/value-objects/ids';

import { SupabaseFoodDiaryDatasource } from '../datasources/supabase-food-diary.datasource';
import { FoodDiaryEntryMapper } from '../mappers/food-diary-entry.mapper';

@Injectable()
export class SupabaseFoodDiaryRepository implements FoodDiaryRepository {
  private readonly datasource = inject(SupabaseFoodDiaryDatasource);
  async getEntries(date: LocalDate) {
    return (await this.datasource.getDay(date)).map((row) => FoodDiaryEntryMapper.toDomain(row));
  }
  async getEntry(id: FoodDiaryEntryId) {
    const row = await this.datasource.getEntry(id.value);
    return row ? FoodDiaryEntryMapper.toDomain(row) : undefined;
  }
  async createEntry(command: CreateFoodDiaryEntryCommand) {
    const id = await this.datasource.create(command);
    const entry = await this.datasource.getEntry(id);
    if (!entry) throw new Error('Created diary entry is unavailable');
    return FoodDiaryEntryMapper.toDomain(entry);
  }
  async updateEntry(command: UpdateFoodDiaryEntryCommand) {
    const id = await this.datasource.update(command);
    const entry = await this.datasource.getEntry(id);
    if (!entry) throw new Error('Updated diary entry is unavailable');
    return FoodDiaryEntryMapper.toDomain(entry);
  }
  deleteEntry(id: FoodDiaryEntryId): Promise<void> {
    return this.datasource.delete(id.value);
  }
}
