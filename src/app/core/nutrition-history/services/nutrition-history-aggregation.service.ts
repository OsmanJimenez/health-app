import { NutrientCode } from '../../catalog/entities/nutrition';
import { LocalDate, toLocalDate } from '../../common/types/date-utils';
import { MealType, NutritionDataCoverage, NutritionTotals } from '../../diary/entities/food-log';
import { NutritionGoalSet } from '../../nutrition-goals/entities/nutrition-goal-set';
import { NutritionGoalComparisonService } from '../../nutrition-goals/services/nutrition-goal-comparison.service';
import {
  DailyNutritionAggregate,
  DailyNutritionHistoryPoint,
  LocalDateRange,
  NutritionHistoryPeriod,
  NutritionHistorySummary,
  NutritionMetricRangeSummary,
  NutritionTrend,
} from '../entities/nutrition-history';
const codes: readonly NutrientCode[] = [
  'energyKcal',
  'protein',
  'carbohydrates',
  'fat',
  'fiber',
  'sugar',
  'sodium',
];
export class NutritionHistoryAggregationService {
  constructor(private readonly comparison: NutritionGoalComparisonService) {}
  build(
    range: LocalDateRange,
    aggregates: readonly DailyNutritionAggregate[],
    goals: readonly NutritionGoalSet[],
  ): NutritionHistoryPeriod {
    const byDate = new Map(aggregates.map((item) => [item.date, item]));
    const days: DailyNutritionHistoryPoint[] = [];
    for (let date = range.start; ; date = this.shift(date, 1)) {
      const aggregate = byDate.get(date);
      const totals = this.toTotals(aggregate);
      const goal = goals.find(
        (item) => item.effectiveFrom <= date && (!item.effectiveTo || item.effectiveTo >= date),
      );
      const base = {
        date,
        entryCount: aggregate?.entryCount ?? 0,
        meals: [] as readonly { type: MealType; entries: readonly []; totals: NutritionTotals }[],
        totals,
      };
      days.push({
        ...base,
        hasEntries: !!aggregate,
        entryCount: base.entryCount,
        goals: goal,
        comparisons: goal ? this.comparison.compare(base, goal) : [],
      });
      if (date === range.end) break;
    }
    return { range, days, summary: this.summary(days) };
  }
  trend(period: NutritionHistoryPeriod, code: NutrientCode): NutritionTrend {
    const split = Math.floor(period.days.length / 2);
    const first = this.recorded(period.days.slice(0, split), code);
    const second = this.recorded(period.days.slice(split), code);
    if (first.length < 3 || second.length < 3)
      return { nutrientCode: code, direction: 'insufficientData' };
    const a = this.average(first),
      b = this.average(second),
      change = b - a,
      pct = a === 0 ? undefined : change / a;
    return {
      nutrientCode: code,
      direction:
        pct !== undefined && Math.abs(pct) < 0.05
          ? 'stable'
          : change > 0
            ? 'increasing'
            : change < 0
              ? 'decreasing'
              : 'stable',
      firstPeriodAverage: a,
      secondPeriodAverage: b,
      absoluteChange: change,
      percentageChange: pct,
    };
  }
  metricRange(period: NutritionHistoryPeriod, code: NutrientCode): NutritionMetricRangeSummary {
    const values = period.days.reduce<{ date: LocalDate; value: number }[]>((result, day) => {
      const value = day.totals[code];
      if (day.hasEntries && value !== undefined) result.push({ date: day.date, value });
      return result;
    }, []);
    if (!values.length) return {};
    let min = values[0],
      max = values[0];
    values.forEach((item) => {
      if (item.value < min.value) min = item;
      if (item.value > max.value) max = item;
    });
    return {
      minimumRecorded: min.value,
      minimumDate: min.date,
      maximumRecorded: max.value,
      maximumDate: max.date,
    };
  }
  private summary(days: readonly DailyNutritionHistoryPoint[]): NutritionHistorySummary {
    const logged = days.filter((d) => d.hasEntries),
      coverage = this.periodCoverage(logged),
      totals = this.sum(logged, coverage),
      calendar = this.divide(totals, days.length),
      registered = this.divide(totals, logged.length);
    const comparisons = days.reduce<DailyNutritionHistoryPoint['comparisons'][number][]>(
      (result, day) => [...result, ...day.comparisons],
      [],
    );
    return {
      calendarDayCount: days.length,
      loggedDayCount: logged.length,
      emptyDayCount: days.length - logged.length,
      totalEntryCount: logged.reduce((a, d) => a + d.entryCount, 0),
      totals,
      calendarDailyAverages: calendar,
      registeredDailyAverages: registered,
      coverage,
      goalAdherence: codes.map((nutrientCode) => {
        const values = comparisons.filter((c) => c.nutrientCode === nutrientCode);
        return {
          nutrientCode,
          comparableDayCount: values.filter((v) => v.state !== 'unknown').length,
          completeCoverageDayCount: values.filter((v) => v.coverage === 'complete').length,
          partialCoverageDayCount: values.filter((v) => v.coverage === 'partial').length,
          unavailableDayCount: values.filter((v) => v.coverage === 'unavailable').length,
          belowDayCount: values.filter((v) => v.state === 'below').length,
          equalDayCount: values.filter((v) => v.state === 'equal').length,
          aboveDayCount: values.filter((v) => v.state === 'above').length,
        };
      }),
    };
  }
  private toTotals(a?: DailyNutritionAggregate): NutritionTotals {
    const amount = (c: NutrientCode) => a?.metrics[c].totalAmount;
    const coverage = {
      energyKcal: this.metricCoverage(
        a?.metrics.energyKcal.informedEntryCount ?? 0,
        a?.entryCount ?? 0,
      ),
      protein: this.metricCoverage(a?.metrics.protein.informedEntryCount ?? 0, a?.entryCount ?? 0),
      carbohydrates: this.metricCoverage(
        a?.metrics.carbohydrates.informedEntryCount ?? 0,
        a?.entryCount ?? 0,
      ),
      fat: this.metricCoverage(a?.metrics.fat.informedEntryCount ?? 0, a?.entryCount ?? 0),
      fiber: this.metricCoverage(a?.metrics.fiber.informedEntryCount ?? 0, a?.entryCount ?? 0),
      sugar: this.metricCoverage(a?.metrics.sugar.informedEntryCount ?? 0, a?.entryCount ?? 0),
      sodium: this.metricCoverage(a?.metrics.sodium.informedEntryCount ?? 0, a?.entryCount ?? 0),
    };
    return {
      energyKcal: amount('energyKcal') ?? 0,
      protein: amount('protein'),
      carbohydrates: amount('carbohydrates'),
      fat: amount('fat'),
      fiber: amount('fiber'),
      sugar: amount('sugar'),
      sodium: amount('sodium'),
      coverage,
    };
  }
  private periodCoverage(days: readonly DailyNutritionHistoryPoint[]) {
    const value = (c: NutrientCode): NutritionDataCoverage => {
      const coverage = days.map((d) => d.totals.coverage[c]);
      return !days.length || coverage.every((v) => v === 'complete')
        ? 'complete'
        : coverage.every((v) => v === 'unavailable')
          ? 'unavailable'
          : 'partial';
    };
    return {
      energyKcal: value('energyKcal'),
      protein: value('protein'),
      carbohydrates: value('carbohydrates'),
      fat: value('fat'),
      fiber: value('fiber'),
      sugar: value('sugar'),
      sodium: value('sodium'),
    };
  }
  private sum(
    days: readonly DailyNutritionHistoryPoint[],
    coverage: Readonly<Record<NutrientCode, NutritionDataCoverage>>,
  ): NutritionTotals {
    const total = (c: NutrientCode) => {
      const values = days.map((d) => d.totals[c]).filter((v): v is number => v !== undefined);
      return values.length ? values.reduce((a, b) => a + b, 0) : undefined;
    };
    return {
      energyKcal: total('energyKcal') ?? 0,
      protein: total('protein'),
      carbohydrates: total('carbohydrates'),
      fat: total('fat'),
      fiber: total('fiber'),
      sugar: total('sugar'),
      sodium: total('sodium'),
      coverage,
    };
  }
  private divide(t: NutritionTotals, count: number): NutritionTotals {
    return {
      energyKcal: count ? t.energyKcal / count : 0,
      protein: count && t.protein !== undefined ? t.protein / count : undefined,
      carbohydrates: count && t.carbohydrates !== undefined ? t.carbohydrates / count : undefined,
      fat: count && t.fat !== undefined ? t.fat / count : undefined,
      fiber: count && t.fiber !== undefined ? t.fiber / count : undefined,
      sugar: count && t.sugar !== undefined ? t.sugar / count : undefined,
      sodium: count && t.sodium !== undefined ? t.sodium / count : undefined,
      coverage: t.coverage,
    };
  }
  private recorded(days: readonly DailyNutritionHistoryPoint[], c: NutrientCode) {
    return days.reduce<number[]>((result, d) => {
      const v = d.totals[c];
      if (d.hasEntries && v !== undefined) result.push(v);
      return result;
    }, []);
  }
  private average(v: readonly number[]) {
    return v.reduce((a, b) => a + b, 0) / v.length;
  }
  private metricCoverage(informed: number, total: number): NutritionDataCoverage {
    return !total || informed === total ? 'complete' : !informed ? 'unavailable' : 'partial';
  }
  private shift(value: string, days: number) {
    const d = new Date(`${value}T12:00:00`);
    d.setDate(d.getDate() + days);
    return toLocalDate(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    );
  }
}
