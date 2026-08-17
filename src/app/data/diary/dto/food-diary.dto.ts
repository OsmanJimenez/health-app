import { Database } from '../../supabase/types/database.types';

export type FoodDiaryEntryRow = Database['public']['Tables']['food_diary_entries']['Row'];
export type FoodDiaryNutrientRow =
  Database['public']['Tables']['food_diary_entry_nutrients']['Row'];
export type FoodDiaryEntryRecord = FoodDiaryEntryRow & {
  readonly food_diary_entry_nutrients: readonly FoodDiaryNutrientRow[];
};
