import { Injectable, computed, inject, signal } from '@angular/core';

import { SetNutritionGoalsCommand } from '@core/nutrition-goals/entities/nutrition-goal-set';
import {
  GetCurrentNutritionGoalsUseCase,
  SetNutritionGoalsUseCase,
} from '@core/nutrition-goals/use-cases/nutrition-goals.use-cases';

import { AuthStore } from '../../auth/state/auth.store';
import { NutritionHistoryInvalidationService } from '../../nutrition-history/state/nutrition-history-invalidation.service';
import { NutritionGoalsViewModelMapper } from '../mappers/nutrition-goals-view-model.mapper';
import { NutritionGoalSetViewModel } from '../models/nutrition-goals.view-models';
type State = {
  readonly status: 'idle' | 'loading' | 'notConfigured' | 'configured' | 'error';
  readonly goals: NutritionGoalSetViewModel | null;
  readonly raw: SetNutritionGoalsCommand | null;
  readonly saving: boolean;
  readonly error: string | null;
};
@Injectable()
export class NutritionGoalsStore {
  private readonly get = inject(GetCurrentNutritionGoalsUseCase);
  private readonly set = inject(SetNutritionGoalsUseCase);
  private readonly auth = inject(AuthStore);
  private readonly historyInvalidation = inject(NutritionHistoryInvalidationService);
  private readonly state = signal<State>({
    status: 'idle',
    goals: null,
    raw: null,
    saving: false,
    error: null,
  });
  readonly status = computed(() => this.state().status);
  readonly goals = computed(() => this.state().goals);
  readonly raw = computed(() => this.state().raw);
  readonly saving = computed(() => this.state().saving);
  readonly error = computed(() => this.state().error);
  async initialize(): Promise<void> {
    if (this.state().status !== 'idle') return this.loadCurrent();
    return this.loadCurrent();
  }
  async loadCurrent(): Promise<void> {
    const user = this.auth.user();
    if (!user) return;
    this.patch({ status: 'loading', error: null });
    try {
      const result = await this.get.execute(user.id);
      if (result.status === 'notConfigured') {
        this.patch({ status: 'notConfigured', goals: null, raw: null });
        return;
      }
      const value = (code: string) =>
        result.goals.values.find((item) => item.nutrientCode === code)?.targetAmount;
      const raw: SetNutritionGoalsCommand = {
        energyKcal: value('energyKcal') ?? 0,
        protein: value('protein'),
        carbohydrates: value('carbohydrates'),
        fat: value('fat'),
        fiber: value('fiber'),
        sugar: value('sugar'),
        sodium: value('sodium'),
      };
      this.patch({
        status: 'configured',
        goals: NutritionGoalsViewModelMapper.goals(result.goals),
        raw,
      });
    } catch {
      this.patch({ status: 'error', error: 'No pudimos cargar los objetivos.' });
    }
  }
  async save(command: SetNutritionGoalsCommand): Promise<boolean> {
    const user = this.auth.user();
    if (!user || this.state().saving) return false;
    this.patch({ saving: true, error: null });
    try {
      const goals = await this.set.execute(user.id, command);
      this.historyInvalidation.invalidate();
      this.patch({
        status: 'configured',
        goals: NutritionGoalsViewModelMapper.goals(goals),
        raw: command,
      });
      return true;
    } catch {
      this.patch({ error: 'No pudimos guardar los objetivos.' });
      return false;
    } finally {
      this.patch({ saving: false });
    }
  }
  retry(): Promise<void> {
    return this.loadCurrent();
  }
  clearError(): void {
    this.patch({ error: null });
  }
  clear(): void {
    this.state.set({ status: 'idle', goals: null, raw: null, saving: false, error: null });
  }
  private patch(value: Partial<State>): void {
    this.state.update((state) => ({ ...state, ...value }));
  }
}
