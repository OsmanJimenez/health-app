import { Database } from '../../supabase/types/database.types';
export type DailyNutritionHistoryRow =
  Database['public']['Functions']['get_daily_nutrition_history']['Returns'][number];
export type GoalSetRow = Database['public']['Tables']['nutrition_goal_sets']['Row'];
export type GoalValueRow = Database['public']['Tables']['nutrition_goal_values']['Row'];
export type GoalSetRecord = GoalSetRow & {
  readonly nutrition_goal_values: readonly GoalValueRow[];
};
