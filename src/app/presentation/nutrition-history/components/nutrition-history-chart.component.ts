import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { NutrientCode } from '@core/catalog/entities/nutrition';
import { DailyNutritionHistoryPoint } from '@core/nutrition-history/entities/nutrition-history';

@Component({
  selector: 'app-nutrition-history-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nutrition-history-chart.component.html',
  styleUrl: './nutrition-history-chart.component.scss',
})
export class NutritionHistoryChartComponent {
  readonly days = input.required<readonly DailyNutritionHistoryPoint[]>();
  readonly nutrient = input.required<NutrientCode>();
  readonly label = input.required<string>();
  readonly chartId = `nutrition-history-${Math.random().toString(36).slice(2)}`;
  readonly width = computed(() => Math.max(340, this.days().length * 14 + 40));
  readonly bars = computed(() => {
    const values = this.days().map((day) => day.totals[this.nutrient()] ?? 0);
    const max = Math.max(...values, 1);
    return this.days().map((day, index) => {
      const value = day.totals[this.nutrient()];
      const height = day.hasEntries ? Math.max(3, ((value ?? 0) / max) * 125) : 3;
      return {
        date: day.date,
        x: 28 + index * 14,
        y: 150 - height,
        height,
        hasEntries: day.hasEntries,
        text: day.hasEntries
          ? value === undefined
            ? 'dato no informado'
            : this.format(value)
          : 'sin registros',
      };
    });
  });
  private format(value: number): string {
    return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(value);
  }
}
