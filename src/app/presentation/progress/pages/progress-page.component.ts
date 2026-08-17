import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { HealthActionTileComponent } from '../../design-system/components/health-action-tile/health-action-tile.component';
import { HealthMetricCardComponent } from '../../design-system/components/health-metric-card/health-metric-card.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthShareButtonComponent } from '../../design-system/components/health-share-button/health-share-button.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import {
  HealthTrendChartComponent,
  HealthTrendPoint,
} from '../../design-system/components/health-trend-chart/health-trend-chart.component';
import { NutritionGoalsStore } from '../../nutrition-goals/state/nutrition-goals.store';
import { NutritionHistoryStore } from '../../nutrition-history/state/nutrition-history.store';
import { WellnessStore } from '../../wellness/state/wellness.store';

@Component({
  selector: 'app-progress-page',
  templateUrl: './progress-page.component.html',
  styleUrl: './progress-page.component.scss',
  imports: [
    IonContent,
    RouterLink,
    HealthActionTileComponent,
    HealthMetricCardComponent,
    HealthPageScaffoldComponent,
    HealthShareButtonComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    HealthTrendChartComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressPageComponent implements OnInit {
  readonly history = inject(NutritionHistoryStore);
  readonly goals = inject(NutritionGoalsStore);
  readonly wellness = inject(WellnessStore);

  readonly completion = computed(() => {
    const summary = this.history.period()?.summary;
    return summary?.calendarDayCount
      ? Math.round((summary.loggedDayCount / summary.calendarDayCount) * 100)
      : 0;
  });
  readonly chartPoints = computed<readonly HealthTrendPoint[]>(() =>
    (this.history.period()?.days ?? []).map((day) => ({
      label: this.shortDate(day.date),
      accessibleLabel: `${this.dateLabel(day.date)}: ${day.hasEntries ? `${this.number(day.totals.energyKcal)} kcal` : 'sin registros'}`,
      value: day.hasEntries ? day.totals.energyKcal : undefined,
      target: day.comparisons.find((item) => item.nutrientCode === 'energyKcal')?.targetAmount,
    })),
  );
  readonly averageEnergy = computed(
    () => this.history.period()?.summary.registeredDailyAverages.energyKcal ?? 0,
  );
  readonly goalCount = computed(() => this.goals.goals()?.values.length ?? 0);
  readonly report = computed(() => {
    const period = this.history.period();
    if (!period) return 'Health App · Progreso\nAún no hay información disponible.';
    const summary = period.summary;
    return [
      'Health App · Progreso',
      `Periodo: ${this.dateLabel(period.range.start)} – ${this.dateLabel(period.range.end)}`,
      `Constancia: ${this.completion()} % (${summary.loggedDayCount} de ${summary.calendarDayCount} días)`,
      `Alimentos registrados: ${summary.totalEntryCount}`,
      `Promedio de energía por día registrado: ${this.number(summary.registeredDailyAverages.energyKcal)} kcal`,
      `Objetivos configurados: ${this.goalCount()}`,
      `Hidratación de hoy: ${this.number(this.wellness.day().waterMl)} de ${this.number(this.wellness.day().waterTargetMl)} ml`,
      this.wellness.day().weightKg === null
        ? 'Peso de hoy: sin registro'
        : `Peso de hoy: ${this.number(this.wellness.day().weightKg ?? 0)} kg`,
    ].join('\n');
  });

  ngOnInit(): void {
    void Promise.all([
      this.history.initialize(),
      this.goals.initialize(),
      this.wellness.initialize(),
    ]);
  }

  retry(): void {
    void Promise.all([this.history.retry(), this.goals.retry(), this.wellness.initialize()]);
  }

  number(value: number): string {
    return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(value);
  }

  dateLabel(date: string): string {
    return new Intl.DateTimeFormat('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`));
  }

  private shortDate(date: string): string {
    return new Intl.DateTimeFormat('es-CO', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`));
  }
}
