import { Injectable, computed, inject, signal } from '@angular/core';

import { toLocalDate } from '@core/common/types/date-utils';
import {
  GetFoodDiaryDayUseCase,
  LocalDateProvider,
} from '@core/diary/use-cases/food-log.use-cases';
import {
  CompareDiaryWithNutritionGoalsUseCase,
  GetNutritionGoalsForDateUseCase,
} from '@core/nutrition-goals/use-cases/nutrition-goals.use-cases';
import { GetNutritionHistoryUseCase } from '@core/nutrition-history/use-cases/nutrition-history.use-cases';
import {
  GetUserPreferencesUseCase,
  SaveDashboardPreferencesUseCase,
} from '@core/profile/use-cases/profile.use-cases';
import { GetSavedProductsUseCase } from '@core/saved-products/use-cases/saved-products.use-cases';
import { MoodValue } from '@core/wellness/entities/wellness';
import { GetWellnessHistoryUseCase } from '@core/wellness/use-cases/wellness.use-cases';

import { AuthStore } from '../../auth/state/auth.store';
import {
  DashboardWidgetId,
  DashboardWidgetPreference,
  DashboardWidgetSize,
  isDashboardWidgetId,
  isDashboardWidgetSize,
} from '../../design-system/components/dashboard-widgets/dashboard-widget.models';
import {
  DASHBOARD_WIDGET_DEFINITIONS,
  DASHBOARD_WIDGET_REGISTRY,
} from '../../design-system/components/dashboard-widgets/dashboard-widget.registry';
import { FoodDiaryViewModelMapper } from '../../diary/mappers/food-diary-view-model.mapper';
import { FoodDiaryDayViewModel } from '../../diary/models/food-diary.view-models';
import { NutritionGoalsViewModelMapper } from '../../nutrition-goals/mappers/nutrition-goals-view-model.mapper';
import { NutritionGoalComparisonViewModel } from '../../nutrition-goals/models/nutrition-goals.view-models';
import { AvailableProductListItemViewModelMapper } from '../../products/mappers/available-product-view-model.mapper';
import { AvailableProductListItemViewModel } from '../../products/models/available-product.view-models';
import { WellnessStore } from '../../wellness/state/wellness.store';

type State = {
  readonly status: 'idle' | 'loading' | 'loaded' | 'empty' | 'error';
  readonly selectedDate: string;
  readonly day: FoodDiaryDayViewModel | null;
  readonly refreshing: boolean;
  readonly error: string | null;
  readonly goalStatus: 'loading' | 'notConfigured' | 'available' | 'error';
  readonly comparisons: readonly NutritionGoalComparisonViewModel[];
};
@Injectable()
export class FoodHomeStore {
  private readonly getDay = inject(GetFoodDiaryDayUseCase);
  private readonly dates = inject(LocalDateProvider);
  private readonly auth = inject(AuthStore);
  private readonly getGoals = inject(GetNutritionGoalsForDateUseCase);
  private readonly compareGoals = inject(CompareDiaryWithNutritionGoalsUseCase);
  private readonly getHistory = inject(GetNutritionHistoryUseCase);
  private readonly getSavedProducts = inject(GetSavedProductsUseCase);
  private readonly getWellnessHistory = inject(GetWellnessHistoryUseCase);
  private readonly getPreferences = inject(GetUserPreferencesUseCase);
  private readonly saveDashboardPreferences = inject(SaveDashboardPreferencesUseCase);
  private readonly wellness = inject(WellnessStore);
  private readonly state = signal<State>({
    status: 'idle',
    selectedDate: '',
    day: null,
    refreshing: false,
    error: null,
    goalStatus: 'loading',
    comparisons: [],
  });
  private request = 0;
  readonly status = computed(() => this.state().status);
  readonly selectedDate = computed(() => this.state().selectedDate);
  readonly day = computed(() => this.state().day);
  readonly error = computed(() => this.state().error);
  readonly isToday = computed(() => this.selectedDate() === this.dates.today());
  readonly goalStatus = computed(() => this.state().goalStatus);
  readonly comparisons = computed(() => this.state().comparisons);
  readonly entryCount = computed(
    () => this.day()?.meals.reduce((total, meal) => total + meal.entries.length, 0) ?? 0,
  );
  readonly completedMealCount = computed(
    () => this.day()?.meals.filter((meal) => meal.entries.length > 0).length ?? 0,
  );
  readonly wellnessDay = this.wellness.day;
  readonly wellnessReminders = this.wellness.reminders;
  readonly nutritionHistory = signal<
    readonly { date: string; registered: boolean; energyKcal: number; entryCount: number }[]
  >([]);
  readonly wellnessHistory = signal<
    readonly { date: string; weightKg: number | null; mood: MoodValue | null }[]
  >([]);
  readonly recentProducts = signal<readonly AvailableProductListItemViewModel[]>([]);
  readonly favoriteProducts = signal<readonly AvailableProductListItemViewModel[]>([]);
  private readonly dashboardKey = 'health-home-dashboard-v2';
  private readonly legacyDashboardKey = 'health-home-dashboard-v1';
  private readonly dashboardState = signal<readonly DashboardWidgetPreference[]>(
    this.readDashboard(),
  );
  private dashboardSaveQueue: Promise<unknown> = Promise.resolve();
  readonly dashboardWidgets = computed(() => this.dashboardState());
  async initialize(date?: string): Promise<void> {
    await this.synchronizeDashboard();
    await this.selectDate(date ?? this.dates.today());
  }
  async selectDate(value: string): Promise<void> {
    let date;
    try {
      date = toLocalDate(value);
    } catch {
      date = this.dates.today();
    }
    if (date > this.dates.today()) date = this.dates.today();
    this.patch({ selectedDate: date, status: 'loading', error: null, goalStatus: 'loading' });
    const request = ++this.request;
    const user = this.auth.user();
    if (!user) return;
    try {
      const [day, goals, , history, recent, favorites, wellnessHistory] = await Promise.all([
        this.getDay.execute(user.id, date),
        this.getGoals.execute(user.id, date).catch(() => undefined),
        this.wellness.initialize(date),
        this.getHistory
          .execute({ start: this.shiftDate(date, -29), end: toLocalDate(date) })
          .catch(() => null),
        this.getSavedProducts.execute('recent').catch(() => []),
        this.getSavedProducts.execute('favorites').catch(() => []),
        this.getWellnessHistory.execute(this.shiftDate(date, -29), date).catch(() => []),
      ]);
      if (request !== this.request) return;
      const view = FoodDiaryViewModelMapper.day(day, this.dates.today());
      const comparison = goals === undefined ? null : this.compareGoals.execute(day, goals);
      this.nutritionHistory.set(
        history?.days.map((item) => ({
          date: item.date,
          registered: item.hasEntries,
          energyKcal: item.totals.energyKcal,
          entryCount: item.entryCount,
        })) ?? [],
      );
      this.wellnessHistory.set(
        wellnessHistory.map((item) => ({
          date: item.date,
          weightKg: item.weightKg,
          mood: item.mood,
        })),
      );
      this.recentProducts.set(
        recent.map((item) => AvailableProductListItemViewModelMapper.map(item)),
      );
      this.favoriteProducts.set(
        favorites.map((item) => AvailableProductListItemViewModelMapper.map(item)),
      );
      this.patch({
        day: view,
        status: view.empty ? 'empty' : 'loaded',
        goalStatus: comparison?.status ?? 'error',
        comparisons:
          comparison?.comparisons.map((item) => NutritionGoalsViewModelMapper.comparison(item)) ??
          [],
      });
    } catch {
      if (request === this.request)
        this.patch({ status: 'error', error: 'No pudimos cargar el diario.' });
    }
  }
  previousDay(): Promise<void> {
    return this.shift(-1);
  }
  nextDay(): Promise<void> {
    return this.isToday() ? Promise.resolve() : this.shift(1);
  }
  goToToday(): Promise<void> {
    return this.selectDate(this.dates.today());
  }
  async refresh(): Promise<void> {
    this.patch({ refreshing: true });
    await this.selectDate(this.selectedDate());
    this.patch({ refreshing: false });
  }
  retry(): Promise<void> {
    return this.selectDate(this.selectedDate());
  }
  addWater(): void {
    this.wellness.addWater(250);
  }
  removeWater(): void {
    this.wellness.removeWater(250);
  }
  toggleReminder(id: string): Promise<void> {
    return this.wellness.toggleReminder(id);
  }
  setMood(value: MoodValue): void {
    this.wellness.setMood(value);
  }
  clear(): void {
    this.request++;
    this.nutritionHistory.set([]);
    this.wellnessHistory.set([]);
    this.recentProducts.set([]);
    this.favoriteProducts.set([]);
    this.state.set({
      status: 'idle',
      selectedDate: '',
      day: null,
      refreshing: false,
      error: null,
      goalStatus: 'loading',
      comparisons: [],
    });
  }
  setWidgetVisibility(id: DashboardWidgetId, visible: boolean): void {
    this.saveDashboard(
      this.dashboardState().map((widget) => (widget.id === id ? { ...widget, visible } : widget)),
    );
  }
  moveWidget(id: DashboardWidgetId, direction: -1 | 1): void {
    const widgets = [...this.dashboardState()];
    const index = widgets.findIndex((widget) => widget.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= widgets.length) return;
    [widgets[index], widgets[target]] = [widgets[target], widgets[index]];
    this.saveDashboard(widgets);
  }
  private shift(days: number): Promise<void> {
    const date = new Date(`${this.selectedDate()}T12:00:00`);
    date.setDate(date.getDate() + days);
    return this.selectDate(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    );
  }
  private shiftDate(value: string, days: number) {
    const date = new Date(`${value}T12:00:00`);
    date.setDate(date.getDate() + days);
    return toLocalDate(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    );
  }
  private patch(value: Partial<State>): void {
    this.state.update((state) => ({ ...state, ...value }));
  }
  private readDashboard(): readonly DashboardWidgetPreference[] {
    const defaults: readonly DashboardWidgetPreference[] = DASHBOARD_WIDGET_REGISTRY.map(
      (widget) => ({
        id: widget.id,
        label: widget.label,
        description: widget.description,
        visible: widget.defaultVisible,
        size: widget.defaultSize,
      }),
    );
    try {
      const storage = globalThis.localStorage;
      const saved = storage?.getItem(this.dashboardKey);
      const legacy = saved ? null : storage?.getItem(this.legacyDashboardKey);
      const source = saved ?? legacy;
      if (!source) return defaults;
      const parsed: unknown = JSON.parse(source);
      const migrated = this.normalizeDashboard(parsed, defaults);
      if (!saved) storage?.setItem(this.dashboardKey, JSON.stringify(migrated));
      return migrated;
    } catch {
      return defaults;
    }
  }
  private normalizeDashboard(
    value: unknown,
    defaults: readonly DashboardWidgetPreference[],
  ): readonly DashboardWidgetPreference[] {
    if (!Array.isArray(value)) return defaults;
    const records = value.filter(
      (item): item is Record<string, unknown> => typeof item === 'object' && item !== null,
    );
    const savedById = new Map<DashboardWidgetId, Record<string, unknown>>();
    const order = new Map<DashboardWidgetId, number>();
    records.forEach((item, index) => {
      if (!isDashboardWidgetId(item['id']) || savedById.has(item['id'])) return;
      savedById.set(item['id'], item);
      order.set(item['id'], index);
    });
    return defaults
      .map((widget) => {
        const saved = savedById.get(widget.id);
        const definition = DASHBOARD_WIDGET_DEFINITIONS.get(widget.id);
        const savedSize = saved?.['size'];
        return {
          ...widget,
          visible: typeof saved?.['visible'] === 'boolean' ? saved['visible'] : widget.visible,
          size:
            isDashboardWidgetSize(savedSize) && definition?.allowedSizes.includes(savedSize)
              ? savedSize
              : widget.size,
        };
      })
      .sort(
        (left, right) =>
          (order.get(left.id) ?? Number.MAX_SAFE_INTEGER) -
          (order.get(right.id) ?? Number.MAX_SAFE_INTEGER),
      );
  }
  private saveDashboard(widgets: readonly DashboardWidgetPreference[]): void {
    this.dashboardState.set(widgets);
    try {
      globalThis.localStorage?.setItem(this.dashboardKey, JSON.stringify(widgets));
    } catch {
      /* preference remains for this session */
    }
    const user = this.auth.user();
    if (!user) return;
    const payload = widgets.map(({ id, visible, size }) => ({ id, visible, size }));
    this.dashboardSaveQueue = this.dashboardSaveQueue
      .catch(() => undefined)
      .then(() => this.saveDashboardPreferences.execute(user.id, payload));
  }

  private async synchronizeDashboard(): Promise<void> {
    const user = this.auth.user();
    if (!user) return;
    try {
      const preferences = await this.getPreferences.execute(user.id);
      if (preferences?.dashboardWidgets.length) {
        const normalized = this.normalizeDashboard(
          preferences.dashboardWidgets,
          this.defaultDashboard(),
        );
        this.dashboardState.set(normalized);
        globalThis.localStorage?.setItem(this.dashboardKey, JSON.stringify(normalized));
      } else {
        const current = this.dashboardState();
        await this.saveDashboardPreferences.execute(
          user.id,
          current.map(({ id, visible, size }) => ({ id, visible, size })),
        );
      }
    } catch {
      /* local cache remains available while the network is unavailable */
    }
  }

  private defaultDashboard(): readonly DashboardWidgetPreference[] {
    return DASHBOARD_WIDGET_REGISTRY.map((widget) => ({
      id: widget.id,
      label: widget.label,
      description: widget.description,
      visible: widget.defaultVisible,
      size: widget.defaultSize,
    }));
  }
  isWidgetVisible(id: DashboardWidgetId): boolean {
    return this.dashboardWidgets().find((widget) => widget.id === id)?.visible ?? true;
  }
  dashboardOrder(id: DashboardWidgetId): number {
    return this.dashboardWidgets().findIndex((widget) => widget.id === id);
  }
  dashboardSize(id: DashboardWidgetId): DashboardWidgetSize {
    return this.dashboardWidgets().find((widget) => widget.id === id)?.size ?? 'wide';
  }
}
