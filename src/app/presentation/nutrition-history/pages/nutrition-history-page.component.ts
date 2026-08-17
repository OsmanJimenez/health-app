import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSelectOption,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';

import { NutrientCode } from '@core/catalog/entities/nutrition';
import {
  NutritionHistoryEntryExport,
  NutritionHistoryPreset,
} from '@core/nutrition-history/entities/nutrition-history';

import { HealthDateFieldComponent } from '../../design-system/components/health-date-field/health-date-field.component';
import { HealthDisclosureComponent } from '../../design-system/components/health-disclosure/health-disclosure.component';
import { HealthMetricCardComponent } from '../../design-system/components/health-metric-card/health-metric-card.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSelectFieldComponent } from '../../design-system/components/health-select-field/health-select-field.component';
import { HealthShareButtonComponent } from '../../design-system/components/health-share-button/health-share-button.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import {
  HealthTrendChartComponent,
  HealthTrendPoint,
} from '../../design-system/components/health-trend-chart/health-trend-chart.component';
import { NutritionHistoryStore } from '../state/nutrition-history.store';

const nutrients: readonly { code: NutrientCode; label: string; unit: string }[] = [
  { code: 'energyKcal', label: 'Energía', unit: 'kcal' },
  { code: 'protein', label: 'Proteína', unit: 'g' },
  { code: 'carbohydrates', label: 'Carbohidratos', unit: 'g' },
  { code: 'fat', label: 'Grasas', unit: 'g' },
  { code: 'fiber', label: 'Fibra', unit: 'g' },
  { code: 'sugar', label: 'Azúcares', unit: 'g' },
  { code: 'sodium', label: 'Sodio', unit: 'mg' },
];

@Component({
  selector: 'app-nutrition-history-page',
  imports: [
    IonButton,
    IonContent,
    IonIcon,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    IonSelectOption,
    FormsModule,
    IonRefresher,
    IonRefresherContent,
    RouterLink,
    HealthStateComponent,
    HealthDateFieldComponent,
    HealthDisclosureComponent,
    HealthMetricCardComponent,
    HealthPageScaffoldComponent,
    HealthSelectFieldComponent,
    HealthShareButtonComponent,
    HealthTrendChartComponent,
    HealthSubpageHeaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nutrition-history-page.component.html',
  styleUrl: './nutrition-history-page.component.scss',
})
export class NutritionHistoryPageComponent implements OnInit {
  readonly store = inject(NutritionHistoryStore);
  readonly nutrientOptions = nutrients;
  readonly presets: readonly { value: NutritionHistoryPreset; label: string }[] = [
    { value: 'last7Days', label: '7 días' },
    { value: 'last30Days', label: '30 días' },
    { value: 'last90Days', label: '90 días' },
    { value: 'currentMonth', label: 'Este mes' },
    { value: 'previousMonth', label: 'Mes anterior' },
  ];
  readonly today = new Date().toLocaleDateString('en-CA');
  customStart = '';
  customEnd = '';
  customError = '';
  get selected() {
    return nutrients.find((item) => item.code === this.store.nutrient()) ?? nutrients[0];
  }
  ngOnInit(): void {
    void this.store.initialize();
  }
  preset(value: NutritionHistoryPreset): void {
    void this.store.selectPreset(value);
  }
  customRange(): void {
    if (!this.customStart || !this.customEnd) {
      this.customError = 'Selecciona las dos fechas del periodo.';
      return;
    }
    if (this.customStart > this.customEnd) {
      this.customError = 'La fecha inicial no puede ser posterior a la fecha final.';
      return;
    }
    this.customError = '';
    void this.store.setCustomRange(this.customStart, this.customEnd);
  }
  async refresh(event: RefresherCustomEvent): Promise<void> {
    await this.store.refresh();
    await event.target.complete();
  }
  value(amount?: number): string {
    return amount === undefined
      ? 'No informado'
      : `${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(amount)} ${this.selected.unit}`;
  }
  count(value: number): string {
    return new Intl.NumberFormat('es-CO').format(value);
  }
  trendLabel(): string {
    const direction = this.store.trend()?.direction;
    return direction === 'increasing'
      ? 'En aumento'
      : direction === 'decreasing'
        ? 'En descenso'
        : direction === 'stable'
          ? 'Estable'
          : 'Datos insuficientes';
  }
  signedValue(amount?: number): string {
    if (amount === undefined) return 'No calculable';
    return `${amount > 0 ? '+' : ''}${this.value(amount)}`;
  }
  percent(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'percent',
      maximumFractionDigits: 1,
    }).format(value);
  }
  goalFor(
    day: import('@core/nutrition-history/entities/nutrition-history').DailyNutritionHistoryPoint,
  ) {
    return day.comparisons.find((item) => item.nutrientCode === this.store.nutrient());
  }
  chartPoints(
    days: readonly import('@core/nutrition-history/entities/nutrition-history').DailyNutritionHistoryPoint[],
  ): readonly HealthTrendPoint[] {
    const compactDate = new Intl.DateTimeFormat('es-CO', {
      day: 'numeric',
      month: days.length > 31 ? 'short' : undefined,
      timeZone: 'UTC',
    });
    return days.map((day) => {
      const value = day.totals[this.store.nutrient()];
      const target = this.goalFor(day)?.targetAmount;
      return {
        label: compactDate.format(new Date(`${day.date}T00:00:00Z`)),
        accessibleLabel: `${this.dateLabel(day.date)}: ${day.hasEntries ? this.value(value) : 'sin registros'}${target === undefined ? '' : `, objetivo ${this.value(target)}`}`,
        value: day.hasEntries ? value : undefined,
        target,
      };
    });
  }
  coverageLabel(value: string): string {
    return value === 'complete'
      ? 'Datos completos'
      : value === 'partial'
        ? 'Datos parciales'
        : 'Datos no disponibles';
  }
  dateLabel(date: string): string {
    return new Intl.DateTimeFormat('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`));
  }
  rangeLabel(start: string, end: string): string {
    return `${this.dateLabel(start)} – ${this.dateLabel(end)}`;
  }
  reversed<T>(items: readonly T[]): readonly T[] {
    return [...items].reverse();
  }
  rangeReport(): string {
    const period = this.store.period();
    if (!period) return 'No hay información disponible para este periodo.';
    const number = (value?: number) =>
      value === undefined
        ? 'No informado'
        : new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(value);
    const totals = period.summary.totals;
    const lines = [
      'Health App · Historial nutricional',
      `Periodo: ${this.rangeLabel(period.range.start, period.range.end)}`,
      `Días del periodo: ${period.summary.calendarDayCount}`,
      `Días registrados: ${period.summary.loggedDayCount}`,
      `Alimentos registrados: ${period.summary.totalEntryCount}`,
      '',
      'Totales del periodo',
      `Energía: ${number(totals.energyKcal)} kcal`,
      `Proteína: ${number(totals.protein)} g`,
      `Carbohidratos: ${number(totals.carbohydrates)} g`,
      `Grasas: ${number(totals.fat)} g`,
      `Fibra: ${number(totals.fiber)} g`,
      `Azúcar: ${number(totals.sugar)} g`,
      `Sodio: ${number(totals.sodium)} mg`,
      '',
      'Promedios por día registrado',
      `Energía: ${number(period.summary.registeredDailyAverages.energyKcal)} kcal`,
      `Proteína: ${number(period.summary.registeredDailyAverages.protein)} g`,
      `Carbohidratos: ${number(period.summary.registeredDailyAverages.carbohydrates)} g`,
      `Grasas: ${number(period.summary.registeredDailyAverages.fat)} g`,
      '',
      'Detalle diario y alimentos',
    ];
    const byDate = new Map<string, NutritionHistoryEntryExport[]>();
    for (const entry of this.store.entries())
      byDate.set(entry.date, [...(byDate.get(entry.date) ?? []), entry]);
    for (const [date, entries] of byDate) {
      lines.push(
        '',
        `${this.dateLabel(date)} · ${entries.length} ${entries.length === 1 ? 'registro' : 'registros'}`,
      );
      const mealNames = [...new Set(entries.map((entry) => entry.mealType))];
      for (const meal of mealNames) {
        lines.push(`${this.mealLabel(meal)}:`);
        for (const entry of entries.filter((item) => item.mealType === meal)) {
          lines.push(
            `- ${entry.productName}${entry.brandName ? ` (${entry.brandName})` : ''}: ${number(entry.quantity)} ${this.unitLabel(entry.quantityUnit)}, ${number(entry.energyKcal)} kcal`,
          );
        }
      }
    }
    if (!period.summary.loggedDayCount) lines.push('- Sin alimentos registrados');
    return lines.join('\n');
  }
  private mealLabel(value: string): string {
    return (
      (
        { breakfast: 'Desayuno', lunch: 'Almuerzo', dinner: 'Cena', snack: 'Snacks' } as Record<
          string,
          string
        >
      )[value] ?? 'Momento personalizado'
    );
  }
  private unitLabel(value: string): string {
    return (
      (
        {
          gram: 'g',
          milligram: 'mg',
          kilogram: 'kg',
          milliliter: 'ml',
          liter: 'l',
          unit: 'unidad',
          serving: 'porción',
        } as Record<string, string>
      )[value] ?? value
    );
  }
}
