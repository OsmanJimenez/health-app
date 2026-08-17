import { Injectable, computed, inject, signal } from '@angular/core';

import { NutrientCode } from '@core/catalog/entities/nutrition';
import { toLocalDate } from '@core/common/types/date-utils';
import {
  NutritionHistoryPeriod,
  NutritionHistoryPreset,
} from '@core/nutrition-history/entities/nutrition-history';
import {
  GetNutritionHistoryEntriesUseCase,
  GetNutritionHistoryUseCase,
  GetNutritionTrendUseCase,
  ResolveNutritionHistoryPresetUseCase,
} from '@core/nutrition-history/use-cases/nutrition-history.use-cases';

import { NutritionHistoryInvalidationService } from './nutrition-history-invalidation.service';

type State = {
  readonly status: 'idle' | 'loading' | 'loaded' | 'empty' | 'error';
  readonly preset: NutritionHistoryPreset;
  readonly nutrient: NutrientCode;
  readonly period: NutritionHistoryPeriod | null;
  readonly error: string | null;
  readonly loadedRevision: number;
};

@Injectable()
export class NutritionHistoryStore {
  private readonly getHistory = inject(GetNutritionHistoryUseCase);
  private readonly getEntries = inject(GetNutritionHistoryEntriesUseCase);
  private readonly getTrend = inject(GetNutritionTrendUseCase);
  private readonly resolvePreset = inject(ResolveNutritionHistoryPresetUseCase);
  private readonly invalidation = inject(NutritionHistoryInvalidationService);
  private readonly state = signal<State>({
    status: 'idle',
    preset: 'last30Days',
    nutrient: 'energyKcal',
    period: null,
    error: null,
    loadedRevision: -1,
  });
  private request = 0;
  readonly status = computed(() => this.state().status);
  readonly preset = computed(() => this.state().preset);
  readonly nutrient = computed(() => this.state().nutrient);
  readonly period = computed(() => this.state().period);
  readonly error = computed(() => this.state().error);
  readonly entries = signal<Awaited<ReturnType<GetNutritionHistoryEntriesUseCase['execute']>>>([]);
  readonly trend = computed(() => {
    const period = this.period();
    return period ? this.getTrend.execute(period, this.nutrient()) : null;
  });
  readonly metricRange = computed(() => {
    const period = this.period();
    return period ? this.getTrend.metricRange(period, this.nutrient()) : null;
  });

  initialize(): Promise<void> {
    if (this.period() && this.state().loadedRevision === this.invalidation.revision())
      return Promise.resolve();
    return this.load(this.resolvePreset.execute(this.preset()));
  }
  selectPreset(preset: NutritionHistoryPreset): Promise<void> {
    if (preset === 'custom') return Promise.resolve();
    this.patch({ preset });
    return this.load(this.resolvePreset.execute(preset));
  }
  selectNutrient(nutrient: NutrientCode): void {
    this.patch({ nutrient });
  }
  setCustomRange(start: string, end: string): Promise<void> {
    this.patch({ preset: 'custom' });
    return this.load({ start: toLocalDate(start), end: toLocalDate(end) });
  }
  refresh(): Promise<void> {
    const period = this.period();
    return this.load(period?.range ?? this.resolvePreset.execute(this.preset()));
  }
  retry(): Promise<void> {
    return this.refresh();
  }
  clear(): void {
    this.request++;
    this.entries.set([]);
    this.state.set({
      status: 'idle',
      preset: 'last30Days',
      nutrient: 'energyKcal',
      period: null,
      error: null,
      loadedRevision: -1,
    });
  }
  private async load(range: NutritionHistoryPeriod['range']): Promise<void> {
    const request = ++this.request;
    this.patch({ status: 'loading', error: null });
    this.entries.set([]);
    try {
      const [period, entries] = await Promise.all([
        this.getHistory.execute(range),
        this.getEntries.execute(range),
      ]);
      if (request !== this.request) return;
      this.patch({
        period,
        status: period.summary.loggedDayCount ? 'loaded' : 'empty',
        loadedRevision: this.invalidation.revision(),
      });
      this.entries.set(entries);
    } catch {
      if (request === this.request)
        this.patch({ status: 'error', error: 'No pudimos cargar el historial nutricional.' });
    }
  }
  private patch(value: Partial<State>): void {
    this.state.update((state) => ({ ...state, ...value }));
  }
}
