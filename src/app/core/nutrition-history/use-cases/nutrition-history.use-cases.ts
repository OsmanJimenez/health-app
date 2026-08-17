import { NutrientCode } from '../../catalog/entities/nutrition';
import { ValidationError } from '../../common/errors/validation.error';
import { toLocalDate } from '../../common/types/date-utils';
import { LocalDateProvider } from '../../diary/use-cases/food-log.use-cases';
import {
  LocalDateRange,
  NutritionHistoryPeriod,
  NutritionHistoryPreset,
} from '../entities/nutrition-history';
import { NutritionHistoryRepository } from '../repositories/nutrition-history.repository';
import { NutritionHistoryAggregationService } from '../services/nutrition-history-aggregation.service';

export class ResolveNutritionHistoryPresetUseCase {
  constructor(private readonly dates: LocalDateProvider) {}
  execute(preset: NutritionHistoryPreset): LocalDateRange {
    const today = this.dates.today();
    const date = new Date(`${today}T12:00:00`);
    if (preset === 'currentMonth')
      return {
        start: toLocalDate(
          `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`,
        ),
        end: today,
      };
    if (preset === 'previousMonth') {
      const end = new Date(date.getFullYear(), date.getMonth(), 0, 12);
      const start = new Date(end.getFullYear(), end.getMonth(), 1, 12);
      return { start: this.local(start), end: this.local(end) };
    }
    const count = preset === 'last7Days' ? 7 : preset === 'last90Days' ? 90 : 30;
    date.setDate(date.getDate() - (count - 1));
    return { start: this.local(date), end: today };
  }
  private local(date: Date) {
    return toLocalDate(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    );
  }
}
export class GetNutritionHistoryUseCase {
  constructor(
    private readonly repository: NutritionHistoryRepository,
    private readonly aggregation: NutritionHistoryAggregationService,
    private readonly dates: LocalDateProvider,
  ) {}
  async execute(range: LocalDateRange): Promise<NutritionHistoryPeriod> {
    this.validate(range);
    const [aggregates, goals] = await Promise.all([
      this.repository.getDailyNutritionHistory(range),
      this.repository.getGoalsForRange(range),
    ]);
    return this.aggregation.build(range, aggregates, goals);
  }
  private validate(range: LocalDateRange): void {
    if (range.start > range.end)
      throw new ValidationError('INVALID_NUTRITION_HISTORY_RANGE', 'Invalid history range');
    if (range.end > this.dates.today())
      throw new ValidationError('FUTURE_NUTRITION_HISTORY_DATE', 'Future history is unavailable');
    let count = 1;
    for (let date = range.start; date !== range.end; count++) {
      const value = new Date(`${date}T12:00:00`);
      value.setDate(value.getDate() + 1);
      date = toLocalDate(
        `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`,
      );
      if (count > 366)
        throw new ValidationError(
          'NUTRITION_HISTORY_RANGE_TOO_LARGE',
          'History range exceeds 366 days',
        );
    }
  }
}
export class GetNutritionTrendUseCase {
  constructor(private readonly aggregation: NutritionHistoryAggregationService) {}
  execute(period: NutritionHistoryPeriod, code: NutrientCode) {
    return this.aggregation.trend(period, code);
  }
  metricRange(period: NutritionHistoryPeriod, code: NutrientCode) {
    return this.aggregation.metricRange(period, code);
  }
}
export class GetNutritionHistoryEntriesUseCase {
  constructor(private readonly repository: NutritionHistoryRepository) {}
  execute(range: LocalDateRange) {
    return this.repository.getEntriesForRange(range);
  }
}
