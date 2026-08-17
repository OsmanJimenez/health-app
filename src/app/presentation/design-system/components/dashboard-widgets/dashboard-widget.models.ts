export const DASHBOARD_WIDGET_IDS = [
  'activity',
  'actions',
  'summary',
  'calories',
  'protein',
  'carbs',
  'fat',
  'water',
  'goals',
  'streak',
  'meal-plan',
  'recent',
  'favorites',
  'weekly',
  'history',
  'weight',
  'mood',
  'reminders',
  'tips',
  'profile',
] as const;

export type DashboardWidgetId = (typeof DASHBOARD_WIDGET_IDS)[number];
export type DashboardWidgetSize = 'compact' | 'medium' | 'wide';
export type DashboardWidgetCategory =
  'overview' | 'nutrition' | 'habits' | 'discovery' | 'progress' | 'account';

export interface DashboardWidgetDefinition {
  readonly id: DashboardWidgetId;
  readonly label: string;
  readonly description: string;
  readonly icon: string;
  readonly category: DashboardWidgetCategory;
  readonly defaultSize: DashboardWidgetSize;
  readonly allowedSizes: readonly DashboardWidgetSize[];
  readonly defaultVisible: boolean;
}

export interface DashboardWidgetPreference {
  readonly id: DashboardWidgetId;
  readonly label: string;
  readonly description: string;
  readonly visible: boolean;
  readonly size: DashboardWidgetSize;
}

export interface HealthActivityWidgetModel {
  readonly dateLabel: string;
  readonly entryCount: number;
  readonly completedMealCount: number;
  readonly totalMealCount: number;
  readonly diaryRoute: string;
  readonly shareText: string;
}

export interface HealthQuickActionItem {
  readonly label: string;
  readonly support: string;
  readonly icon: string;
  readonly route: string;
  readonly tone: 'primary' | 'secondary';
}

export interface HealthQuickActionsWidgetModel {
  readonly actions: readonly HealthQuickActionItem[];
}

export interface HealthDailyMacroModel {
  readonly label: string;
  readonly value: string;
  readonly icon: string;
  readonly tone: 'primary' | 'secondary' | 'tertiary';
}

export interface HealthDailyGoalModel {
  readonly code: string;
  readonly label: string;
  readonly consumedLabel: string;
  readonly targetLabel: string;
  readonly percentageLabel: string | null;
  readonly differenceLabel: string | null;
  readonly coverageLabel: string | null;
  readonly progress: number;
  readonly route: string;
  readonly actionLabel: string;
}

export interface HealthDailySummaryWidgetModel {
  readonly energy: string;
  readonly energyProgress: number;
  readonly energyTargetLabel: string | null;
  readonly energySupport: string;
  readonly dateLabel: string;
  readonly empty: boolean;
  readonly macros: readonly HealthDailyMacroModel[];
  readonly goalStatus: 'loading' | 'notConfigured' | 'available' | 'error';
  readonly goals: readonly HealthDailyGoalModel[];
  readonly diaryRoute: string;
  readonly historyRoute: string;
  readonly goalsEditRoute: string;
  readonly canConfigureGoals: boolean;
  readonly shareText: string;
}

export interface HealthNutrientWidgetModel {
  readonly consumedLabel: string;
  readonly targetLabel: string | null;
  readonly differenceLabel: string;
  readonly progress: number;
  readonly route: string;
  readonly shareText: string;
}

export type HealthEnergyWidgetModel = HealthNutrientWidgetModel;
export type HealthProteinWidgetModel = HealthNutrientWidgetModel;
export type HealthCarbohydratesWidgetModel = HealthNutrientWidgetModel;
export type HealthFatWidgetModel = HealthNutrientWidgetModel;

export interface HealthGoalsWidgetModel {
  readonly configured: boolean;
  readonly total: number;
  readonly reached: number;
  readonly averageProgress: number;
  readonly route: string;
  readonly editRoute: string;
  readonly shareText: string;
}

export interface HealthWaterWidgetModel {
  readonly consumedMl: number;
  readonly targetMl: number;
  readonly progress: number;
  readonly route: string;
  readonly shareText: string;
}

export interface HealthStreakDayModel {
  readonly date: string;
  readonly weekday: string;
  readonly day: string;
  readonly registered: boolean;
  readonly selected: boolean;
}

export interface HealthStreakWidgetModel {
  readonly count: number;
  readonly days: readonly HealthStreakDayModel[];
  readonly route: string;
  readonly shareText: string;
}

export interface HealthMealPlanMomentModel {
  readonly label: string;
  readonly energyLabel: string;
  readonly entryCount: number;
  readonly completed: boolean;
}

export interface HealthMealPlanWidgetModel {
  readonly moments: readonly HealthMealPlanMomentModel[];
  readonly completedCount: number;
  readonly route: string;
  readonly shareText: string;
}

export interface HealthReminderItemModel {
  readonly id: string;
  readonly title: string;
  readonly time: string;
  readonly active: boolean;
}

export interface HealthRemindersWidgetModel {
  readonly reminders: readonly HealthReminderItemModel[];
  readonly route: string;
  readonly shareText: string;
}

export interface HealthProductWidgetItemModel {
  readonly id: string;
  readonly name: string;
  readonly caloriesLabel: string;
  readonly iconKey: string | null;
  readonly colorHex: string | null;
  readonly route: string;
}

export interface HealthRecentWidgetModel {
  readonly products: readonly HealthProductWidgetItemModel[];
  readonly route: string;
  readonly shareText: string;
}

export interface HealthFavoritesWidgetModel {
  readonly products: readonly HealthProductWidgetItemModel[];
  readonly route: string;
  readonly shareText: string;
}

export interface HealthTipWidgetModel {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly actionLabel: string;
  readonly route: string;
  readonly shareText: string;
}

export interface HealthWeeklyDayModel {
  readonly date: string;
  readonly label: string;
  readonly energyKcal: number;
  readonly registered: boolean;
  readonly selected: boolean;
}

export interface HealthWeeklyWidgetModel {
  readonly days: readonly HealthWeeklyDayModel[];
  readonly loggedDays: number;
  readonly averageEnergyKcal: number;
  readonly route: string;
  readonly shareText: string;
}

export interface HealthHistoryPointModel {
  readonly date: string;
  readonly value: number;
}

export interface HealthHistoryWidgetModel {
  readonly points: readonly HealthHistoryPointModel[];
  readonly loggedDays: number;
  readonly totalEntries: number;
  readonly trendLabel: string;
  readonly route: string;
  readonly shareText: string;
}

export interface HealthWeightWidgetModel {
  readonly currentKg: number | null;
  readonly changeKg: number | null;
  readonly points: readonly HealthHistoryPointModel[];
  readonly route: string;
  readonly shareText: string;
}

export interface HealthMoodDayModel {
  readonly date: string;
  readonly value: number | null;
  readonly label: string;
}

export interface HealthMoodWidgetModel {
  readonly current: number | null;
  readonly average: number | null;
  readonly days: readonly HealthMoodDayModel[];
  readonly route: string;
  readonly shareText: string;
}

export interface HealthProfileWidgetModel {
  readonly displayName: string;
  readonly initials: string;
  readonly goalLabel: string;
  readonly activityLabel: string;
  readonly weightLabel: string;
  readonly heightLabel: string;
  readonly route: string;
  readonly editRoute: string;
  readonly shareText: string;
}

export function isDashboardWidgetId(value: unknown): value is DashboardWidgetId {
  return typeof value === 'string' && DASHBOARD_WIDGET_IDS.some((id) => id === value);
}

export function isDashboardWidgetSize(value: unknown): value is DashboardWidgetSize {
  return value === 'compact' || value === 'medium' || value === 'wide';
}
