import { Database } from '../../supabase/types/database.types';
export type NutritionGoalSetRow = Database['public']['Tables']['nutrition_goal_sets']['Row'];
export type NutritionGoalValueRow = Database['public']['Tables']['nutrition_goal_values']['Row'];
export type NutritionGoalSetRecord = NutritionGoalSetRow & {
  readonly nutrition_goal_values: readonly NutritionGoalValueRow[];
};
