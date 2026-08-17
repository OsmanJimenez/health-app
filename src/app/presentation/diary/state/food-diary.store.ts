import { Injectable, computed, inject, signal } from '@angular/core';

import { toLocalDate } from '@core/common/types/date-utils';
import {
  DeleteFoodDiaryEntryUseCase,
  GetFoodDiaryDayUseCase,
  LocalDateProvider,
} from '@core/diary/use-cases/food-log.use-cases';
import { GetMealSectionsUseCase } from '@core/diary/use-cases/meal-sections.use-cases';
import { FoodDiaryEntryId } from '@core/user/value-objects/ids';

import { AuthStore } from '../../auth/state/auth.store';
import { NutritionHistoryInvalidationService } from '../../nutrition-history/state/nutrition-history-invalidation.service';
import { FoodDiaryViewModelMapper } from '../mappers/food-diary-view-model.mapper';
import { FoodDiaryDayViewModel } from '../models/food-diary.view-models';

type State = {
  readonly status: 'idle' | 'loading' | 'loaded' | 'empty' | 'error';
  readonly selectedDate: string;
  readonly day: FoodDiaryDayViewModel | null;
  readonly refreshing: boolean;
  readonly deletingEntryId: string | null;
  readonly error: string | null;
};
@Injectable()
export class FoodDiaryStore {
  private readonly getDay = inject(GetFoodDiaryDayUseCase);
  private readonly deleteUseCase = inject(DeleteFoodDiaryEntryUseCase);
  private readonly dates = inject(LocalDateProvider);
  private readonly auth = inject(AuthStore);
  private readonly historyInvalidation = inject(NutritionHistoryInvalidationService);
  private readonly getMealSections = inject(GetMealSectionsUseCase);
  private readonly state = signal<State>({
    status: 'idle',
    selectedDate: '',
    day: null,
    refreshing: false,
    deletingEntryId: null,
    error: null,
  });
  private request = 0;
  readonly status = computed(() => this.state().status);
  readonly selectedDate = computed(() => this.state().selectedDate);
  readonly day = computed(() => this.state().day);
  readonly error = computed(() => this.state().error);
  readonly isToday = computed(() => this.selectedDate() === this.dates.today());
  initialize(date?: string): Promise<void> {
    return this.selectDate(date ?? this.dates.today());
  }
  async selectDate(value: string): Promise<void> {
    let date;
    try {
      date = toLocalDate(value);
    } catch {
      date = this.dates.today();
    }
    if (date > this.dates.today()) date = this.dates.today();
    this.patch({ selectedDate: date, status: 'loading', error: null });
    const request = ++this.request;
    const user = this.auth.user();
    if (!user) return;
    try {
      const [day, sections] = await Promise.all([
        this.getDay.execute(user.id, date),
        this.getMealSections.execute(),
      ]);
      if (request !== this.request) return;
      const sectionTypes = new Set(day.meals.map((meal) => meal.type));
      const emptyTotals = {
        energyKcal: 0,
        coverage: {
          energyKcal: 'complete' as const,
          protein: 'complete' as const,
          carbohydrates: 'complete' as const,
          fat: 'complete' as const,
          fiber: 'complete' as const,
          sugar: 'complete' as const,
          sodium: 'complete' as const,
        },
      };
      const emptyCustomMeals = sections
        .filter((section) => section.active && !sectionTypes.has(section.mealType))
        .map((section) => ({ type: section.mealType, entries: [], totals: emptyTotals }));
      const enriched = { ...day, meals: [...day.meals, ...emptyCustomMeals] };
      const view = FoodDiaryViewModelMapper.day(
        enriched,
        this.dates.today(),
        new Map(sections.map((section) => [section.mealType, section.name])),
      );
      this.patch({
        day: view,
        status: view.empty ? 'empty' : 'loaded',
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
  async deleteEntry(id: string): Promise<void> {
    const user = this.auth.user();
    if (!user) return;
    this.patch({ deletingEntryId: id });
    try {
      await this.deleteUseCase.execute(user.id, FoodDiaryEntryId.create(id));
      this.historyInvalidation.invalidate();
      await this.selectDate(this.selectedDate());
    } finally {
      this.patch({ deletingEntryId: null });
    }
  }
  clear(): void {
    this.request++;
    this.state.set({
      status: 'idle',
      selectedDate: '',
      day: null,
      refreshing: false,
      deletingEntryId: null,
      error: null,
    });
  }
  private shift(days: number): Promise<void> {
    const date = new Date(`${this.selectedDate()}T12:00:00`);
    date.setDate(date.getDate() + days);
    return this.selectDate(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    );
  }
  private patch(value: Partial<State>): void {
    this.state.update((state) => ({ ...state, ...value }));
  }
}
