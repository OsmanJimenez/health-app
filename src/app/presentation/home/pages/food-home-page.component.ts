import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';

import {
  HealthActivityWidgetModel,
  HealthCarbohydratesWidgetModel,
  HealthDailySummaryWidgetModel,
  HealthEnergyWidgetModel,
  HealthFatWidgetModel,
  HealthFavoritesWidgetModel,
  HealthGoalsWidgetModel,
  HealthHistoryWidgetModel,
  HealthMealPlanWidgetModel,
  HealthMoodWidgetModel,
  HealthNutrientWidgetModel,
  HealthProfileWidgetModel,
  HealthProteinWidgetModel,
  HealthQuickActionsWidgetModel,
  HealthRecentWidgetModel,
  HealthRemindersWidgetModel,
  HealthStreakWidgetModel,
  HealthTipWidgetModel,
  HealthWaterWidgetModel,
  HealthWeeklyWidgetModel,
  HealthWeightWidgetModel,
} from '../../design-system/components/dashboard-widgets/dashboard-widget.models';
import { HealthActivityWidgetComponent } from '../../design-system/components/dashboard-widgets/health-activity-widget/health-activity-widget.component';
import { HealthCarbohydratesWidgetComponent } from '../../design-system/components/dashboard-widgets/health-carbohydrates-widget/health-carbohydrates-widget.component';
import { HealthDailySummaryWidgetComponent } from '../../design-system/components/dashboard-widgets/health-daily-summary-widget/health-daily-summary-widget.component';
import {
  HealthDashboardGridComponent,
  HealthDashboardGridItemComponent,
} from '../../design-system/components/dashboard-widgets/health-dashboard-grid/health-dashboard-grid.component';
import { HealthEnergyWidgetComponent } from '../../design-system/components/dashboard-widgets/health-energy-widget/health-energy-widget.component';
import { HealthFatWidgetComponent } from '../../design-system/components/dashboard-widgets/health-fat-widget/health-fat-widget.component';
import { HealthFavoritesWidgetComponent } from '../../design-system/components/dashboard-widgets/health-favorites-widget/health-favorites-widget.component';
import { HealthGoalsWidgetComponent } from '../../design-system/components/dashboard-widgets/health-goals-widget/health-goals-widget.component';
import { HealthHistoryWidgetComponent } from '../../design-system/components/dashboard-widgets/health-history-widget/health-history-widget.component';
import { HealthMealPlanWidgetComponent } from '../../design-system/components/dashboard-widgets/health-meal-plan-widget/health-meal-plan-widget.component';
import { HealthMoodWidgetComponent } from '../../design-system/components/dashboard-widgets/health-mood-widget/health-mood-widget.component';
import { HealthProfileWidgetComponent } from '../../design-system/components/dashboard-widgets/health-profile-widget/health-profile-widget.component';
import { HealthProteinWidgetComponent } from '../../design-system/components/dashboard-widgets/health-protein-widget/health-protein-widget.component';
import { HealthQuickActionsWidgetComponent } from '../../design-system/components/dashboard-widgets/health-quick-actions-widget/health-quick-actions-widget.component';
import { HealthRecentWidgetComponent } from '../../design-system/components/dashboard-widgets/health-recent-widget/health-recent-widget.component';
import { HealthRemindersWidgetComponent } from '../../design-system/components/dashboard-widgets/health-reminders-widget/health-reminders-widget.component';
import { HealthStreakWidgetComponent } from '../../design-system/components/dashboard-widgets/health-streak-widget/health-streak-widget.component';
import { HealthTipWidgetComponent } from '../../design-system/components/dashboard-widgets/health-tip-widget/health-tip-widget.component';
import { HealthWaterWidgetComponent } from '../../design-system/components/dashboard-widgets/health-water-widget/health-water-widget.component';
import { HealthWeeklyWidgetComponent } from '../../design-system/components/dashboard-widgets/health-weekly-widget/health-weekly-widget.component';
import { HealthWeightWidgetComponent } from '../../design-system/components/dashboard-widgets/health-weight-widget/health-weight-widget.component';
import {
  HealthDashboardCustomizerComponent,
  DashboardWidgetId,
} from '../../design-system/components/health-dashboard-customizer/health-dashboard-customizer.component';
import { HealthDateNavigatorComponent } from '../../design-system/components/health-date-navigator/health-date-navigator.component';
import { HealthHeroHeaderComponent } from '../../design-system/components/health-hero-header/health-hero-header.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { ProfileStore } from '../../profile/state/profile.store';
import { FoodHomeStore } from '../state/food-home.store';

@Component({
  selector: 'app-food-home-page',
  imports: [
    IonButton,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    HealthStateComponent,
    HealthDateNavigatorComponent,
    HealthDashboardCustomizerComponent,
    HealthDashboardGridComponent,
    HealthDashboardGridItemComponent,
    HealthActivityWidgetComponent,
    HealthQuickActionsWidgetComponent,
    HealthDailySummaryWidgetComponent,
    HealthEnergyWidgetComponent,
    HealthProteinWidgetComponent,
    HealthCarbohydratesWidgetComponent,
    HealthFatWidgetComponent,
    HealthGoalsWidgetComponent,
    HealthWaterWidgetComponent,
    HealthStreakWidgetComponent,
    HealthMealPlanWidgetComponent,
    HealthRemindersWidgetComponent,
    HealthRecentWidgetComponent,
    HealthFavoritesWidgetComponent,
    HealthTipWidgetComponent,
    HealthWeeklyWidgetComponent,
    HealthHistoryWidgetComponent,
    HealthWeightWidgetComponent,
    HealthMoodWidgetComponent,
    HealthProfileWidgetComponent,
    HealthHeroHeaderComponent,
    HealthPageScaffoldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './food-home-page.component.html',
  styleUrl: './food-home-page.component.scss',
})
export class FoodHomePageComponent {
  readonly store = inject(FoodHomeStore);
  private readonly profileStore = inject(ProfileStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly today = this.local(new Date());
  readonly customizing = signal(false);
  readonly activityWidget = computed<HealthActivityWidgetModel>(() => {
    const day = this.store.day();
    return {
      dateLabel: day?.dateLabel ?? this.store.selectedDate(),
      entryCount: this.store.entryCount(),
      completedMealCount: this.store.completedMealCount(),
      totalMealCount: day?.meals.length ?? 0,
      diaryRoute: `/app/diary/${this.store.selectedDate()}`,
      shareText: this.dailyReport(),
    };
  });
  readonly quickActionsWidget = computed<HealthQuickActionsWidgetModel>(() => ({
    actions: [
      {
        label: 'Registrar alimentos',
        support: 'Abrir el diario de hoy',
        icon: 'restaurant-outline',
        route: `/app/diary/${this.store.selectedDate()}`,
        tone: 'primary',
      },
      {
        label: 'Revisar objetivos',
        support: 'Ver referencias diarias',
        icon: 'nutrition-outline',
        route: '/app/wellness/goals',
        tone: 'secondary',
      },
    ],
  }));
  readonly summaryWidget = computed<HealthDailySummaryWidgetModel | null>(() => {
    const day = this.store.day();
    if (!day) return null;
    const energyGoal = this.store.comparisons().find((goal) => goal.code === 'energyKcal');
    return {
      energy: day.totals.energy,
      energyProgress: Math.round((energyGoal?.visualRatio ?? 0) * 100),
      energyTargetLabel: energyGoal?.targetLabel ?? null,
      energySupport:
        energyGoal?.differenceLabel ?? 'Energía aportada por los alimentos registrados',
      dateLabel: day.dateLabel,
      empty: day.empty,
      macros: [
        {
          label: 'Proteína',
          value: day.totals.protein ?? '—',
          icon: 'fitness-outline',
          tone: 'primary',
        },
        {
          label: 'Carbohidratos',
          value: day.totals.carbohydrates ?? '—',
          icon: 'nutrition-outline',
          tone: 'secondary',
        },
        {
          label: 'Grasas',
          value: day.totals.fat ?? '—',
          icon: 'water-outline',
          tone: 'tertiary',
        },
      ],
      goalStatus: this.store.goalStatus(),
      goals: this.store.comparisons().map((goal) => ({
        code: goal.code,
        label: goal.label,
        consumedLabel: goal.consumedLabel,
        targetLabel: goal.targetLabel,
        percentageLabel: goal.percentageLabel ?? null,
        differenceLabel: goal.differenceLabel ?? null,
        coverageLabel: goal.coverageLabel ?? null,
        progress: goal.visualRatio * 100,
        route: `/app/wellness/recommendations/${goal.code}`,
        actionLabel: this.isMaximumGoal(goal.code)
          ? 'Ver alternativas bajas'
          : 'Ver alimentos recomendados',
      })),
      diaryRoute: `/app/diary/${this.store.selectedDate()}`,
      historyRoute: '/app/wellness/history',
      goalsEditRoute: '/app/wellness/goals/edit',
      canConfigureGoals: this.store.isToday(),
      shareText: this.dailyReport(),
    };
  });
  readonly energyWidget = computed<HealthEnergyWidgetModel>(() =>
    this.nutrientWidget('energyKcal', this.store.day()?.totals.energy ?? '—'),
  );
  readonly proteinWidget = computed<HealthProteinWidgetModel>(() =>
    this.nutrientWidget('protein', this.store.day()?.totals.protein ?? '—'),
  );
  readonly carbohydratesWidget = computed<HealthCarbohydratesWidgetModel>(() =>
    this.nutrientWidget('carbohydrates', this.store.day()?.totals.carbohydrates ?? '—'),
  );
  readonly fatWidget = computed<HealthFatWidgetModel>(() =>
    this.nutrientWidget('fat', this.store.day()?.totals.fat ?? '—'),
  );
  readonly goalsWidget = computed<HealthGoalsWidgetModel>(() => {
    const comparisons = this.store.comparisons();
    const average = comparisons.length
      ? comparisons.reduce((sum, item) => sum + Math.min(1, item.visualRatio), 0) /
        comparisons.length
      : 0;
    return {
      configured: this.store.goalStatus() === 'available',
      total: comparisons.length,
      reached: comparisons.filter((item) => item.visualRatio >= 1).length,
      averageProgress: Math.round(average * 100),
      route: '/app/wellness/goals',
      editRoute: '/app/wellness/goals/edit',
      shareText: this.widgetShare(
        'Objetivos',
        `${comparisons.length} configurados`,
        `${comparisons.filter((item) => item.visualRatio >= 1).length} alcanzados`,
      ),
    };
  });
  readonly waterWidget = computed<HealthWaterWidgetModel>(() => {
    const day = this.store.wellnessDay();
    return {
      consumedMl: day.waterMl,
      targetMl: day.waterTargetMl,
      progress: Math.round(Math.min(100, (day.waterMl / day.waterTargetMl) * 100)),
      route: '/app/wellness/hydration',
      shareText: this.widgetShare(
        'Hidratación',
        `${day.waterMl} ml`,
        `Meta ${day.waterTargetMl} ml`,
      ),
    };
  });
  readonly streakWidget = computed<HealthStreakWidgetModel>(() => {
    const selected = this.store.selectedDate();
    const activity = new Map(
      this.store.nutritionHistory().map((day) => [day.date, day.registered]),
    );
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = this.offsetDate(selected, index - 6);
      const parsed = new Date(`${date}T12:00:00`);
      return {
        date,
        weekday: new Intl.DateTimeFormat('es-CO', { weekday: 'short' })
          .format(parsed)
          .replace('.', ''),
        day: String(parsed.getDate()),
        registered: activity.get(date) ?? (date === selected && this.store.entryCount() > 0),
        selected: date === selected,
      };
    });
    let count = 0;
    for (let index = days.length - 1; index >= 0 && days[index]?.registered; index--) count++;
    return {
      count,
      days,
      route: '/app/wellness/history',
      shareText: this.widgetShare(
        'Racha',
        `${count} ${count === 1 ? 'día' : 'días'}`,
        'Días consecutivos con alimentación registrada',
      ),
    };
  });
  readonly mealPlanWidget = computed<HealthMealPlanWidgetModel>(() => {
    const moments =
      this.store.day()?.meals.map((meal) => ({
        label: meal.label,
        energyLabel: meal.energyLabel,
        entryCount: meal.entries.length,
        completed: meal.entries.length > 0,
      })) ?? [];
    return {
      moments,
      completedCount: moments.filter((moment) => moment.completed).length,
      route: `/app/diary/${this.store.selectedDate()}`,
      shareText: this.widgetShare(
        'Plan de comidas',
        `${moments.filter((moment) => moment.completed).length} de ${moments.length}`,
        'Momentos registrados',
      ),
    };
  });
  readonly remindersWidget = computed<HealthRemindersWidgetModel>(() => ({
    reminders: this.store.wellnessReminders().slice(0, 3),
    route: '/app/wellness/reminders',
    shareText: this.widgetShare(
      'Recordatorios',
      `${this.store.wellnessReminders().filter((item) => item.active).length} activos`,
      'Hábitos configurados',
    ),
  }));
  readonly recentWidget = computed<HealthRecentWidgetModel>(() => {
    const products = this.store
      .recentProducts()
      .slice(0, 6)
      .map((item) => ({
        id: item.key,
        name: item.name,
        caloriesLabel: item.caloriesLabel,
        iconKey: item.iconKey ?? null,
        colorHex: item.colorHex ?? null,
        route: item.detailRoute,
      }));
    return {
      products,
      route: '/app/products/recent',
      shareText: this.widgetShare(
        'Productos recientes',
        `${products.length} disponibles`,
        products.map((item) => item.name).join(', ') || 'Sin productos recientes',
      ),
    };
  });
  readonly favoritesWidget = computed<HealthFavoritesWidgetModel>(() => {
    const products = this.store
      .favoriteProducts()
      .slice(0, 3)
      .map((item) => ({
        id: item.key,
        name: item.name,
        caloriesLabel: item.caloriesLabel,
        iconKey: item.iconKey ?? null,
        colorHex: item.colorHex ?? null,
        route: item.detailRoute,
      }));
    return {
      products,
      route: '/app/products/favorites',
      shareText: this.widgetShare(
        'Favoritos',
        `${products.length} disponibles`,
        products.map((item) => item.name).join(', ') || 'Sin productos favoritos',
      ),
    };
  });
  readonly tipWidget = computed<HealthTipWidgetModel>(() => {
    const deficit = this.store
      .comparisons()
      .filter((item) => !this.isMaximumGoal(item.code) && item.visualRatio < 1)
      .sort((left, right) => left.visualRatio - right.visualRatio)[0];
    const empty = this.store.entryCount() === 0;
    const title = deficit
      ? `Acércate a tu objetivo de ${deficit.label.toLocaleLowerCase('es-CO')}`
      : empty
        ? 'Registra tu primera comida'
        : 'Tu registro diario está al día';
    const description = deficit?.differenceLabel
      ? `${deficit.differenceLabel}. Revisa alimentos de tu catálogo que pueden ayudarte.`
      : empty
        ? 'Con un primer registro podremos darte recomendaciones basadas en información real.'
        : 'Consulta el historial para entender cómo evoluciona tu alimentación.';
    const route = deficit
      ? `/app/wellness/recommendations/${deficit.code}`
      : empty
        ? `/app/diary/${this.store.selectedDate()}`
        : '/app/wellness/history';
    return {
      eyebrow: deficit ? 'Sugerencia personalizada' : 'Consejo del día',
      title,
      description,
      actionLabel: deficit ? 'Ver alimentos' : empty ? 'Abrir diario' : 'Ver evolución',
      route,
      shareText: this.widgetShare('Consejo', title, description),
    };
  });
  readonly weeklyWidget = computed<HealthWeeklyWidgetModel>(() => {
    const source = this.store.nutritionHistory().slice(-7);
    const days = source.map((item) => ({
      date: item.date,
      label: new Intl.DateTimeFormat('es-CO', { weekday: 'narrow' }).format(
        new Date(`${item.date}T12:00:00`),
      ),
      energyKcal: Math.round(item.energyKcal),
      registered: item.registered,
      selected: item.date === this.store.selectedDate(),
    }));
    const registered = source.filter((item) => item.registered);
    const average = registered.length
      ? Math.round(registered.reduce((sum, item) => sum + item.energyKcal, 0) / registered.length)
      : 0;
    return {
      days,
      loggedDays: registered.length,
      averageEnergyKcal: average,
      route: '/app/wellness/history',
      shareText: this.widgetShare(
        'Semana',
        `${registered.length} de 7 días registrados`,
        `Promedio ${average} kcal`,
      ),
    };
  });
  readonly historyWidget = computed<HealthHistoryWidgetModel>(() => {
    const history = this.store.nutritionHistory();
    const registered = history.filter((item) => item.registered);
    const midpoint = Math.max(1, Math.floor(registered.length / 2));
    const first = this.average(registered.slice(0, midpoint).map((item) => item.energyKcal));
    const second = this.average(registered.slice(midpoint).map((item) => item.energyKcal));
    const change = first ? ((second - first) / first) * 100 : 0;
    const trend =
      registered.length < 2
        ? 'sin datos'
        : Math.abs(change) < 5
          ? 'estable'
          : change > 0
            ? 'al alza'
            : 'a la baja';
    return {
      points: history.map((item) => ({ date: item.date, value: item.energyKcal })),
      loggedDays: registered.length,
      totalEntries: history.reduce((sum, item) => sum + item.entryCount, 0),
      trendLabel: trend,
      route: '/app/wellness/history',
      shareText: this.widgetShare(
        'Historial',
        `${registered.length} días registrados`,
        `Tendencia de energía ${trend}`,
      ),
    };
  });
  readonly weightWidget = computed<HealthWeightWidgetModel>(() => {
    const points = this.store
      .wellnessHistory()
      .reduce<HealthWeightWidgetModel['points']>(
        (result, item) =>
          item.weightKg === null ? result : [...result, { date: item.date, value: item.weightKg }],
        [],
      );
    const last = points.length ? points[points.length - 1] : undefined;
    const current = last?.value ?? this.store.wellnessDay().weightKg;
    const change =
      last && points.length > 1 ? Number((last.value - points[0].value).toFixed(2)) : null;
    return {
      currentKg: current,
      changeKg: change,
      points,
      route: '/app/wellness/weight',
      shareText: this.widgetShare(
        'Peso',
        current === null ? 'Sin registro' : `${current} kg`,
        change === null ? 'Sin tendencia disponible' : `Cambio ${change} kg`,
      ),
    };
  });
  readonly moodWidget = computed<HealthMoodWidgetModel>(() => {
    const history = new Map(this.store.wellnessHistory().map((item) => [item.date, item.mood]));
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = this.offsetDate(this.store.selectedDate(), index - 6);
      return {
        date,
        value:
          history.get(date) ??
          (date === this.store.selectedDate() ? this.store.wellnessDay().mood : null),
        label: new Intl.DateTimeFormat('es-CO', { weekday: 'narrow' }).format(
          new Date(`${date}T12:00:00`),
        ),
      };
    });
    const values = days
      .map((day) => day.value)
      .filter((value): value is NonNullable<typeof value> => value !== null);
    const average = values.length ? Number(this.average(values).toFixed(1)) : null;
    return {
      current: this.store.wellnessDay().mood,
      average,
      days,
      route: '/app/wellness/mood',
      shareText: this.widgetShare(
        'Estado de ánimo',
        this.moodLabel(this.store.wellnessDay().mood),
        average === null ? 'Sin promedio semanal' : `Promedio semanal ${average}/5`,
      ),
    };
  });
  readonly profileWidget = computed<HealthProfileWidgetModel>(() => {
    const profile = this.profileStore.profile();
    const name = profile?.displayName.trim() || 'Tu perfil';
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.slice(0, 1).toUpperCase())
      .join('');
    const weight = this.store.wellnessDay().weightKg ?? profile?.weight?.kilograms ?? null;
    return {
      displayName: name,
      initials: initials || 'H',
      goalLabel: this.profileGoalLabel(profile?.primaryGoal),
      activityLabel: this.activityLabel(profile?.activityLevel),
      weightLabel: weight === null ? 'Sin registro' : `${weight} kg`,
      heightLabel: profile?.height ? `${profile.height.centimeters} cm` : 'Sin registro',
      route: '/app/profile',
      editRoute: '/app/profile/edit',
      shareText: this.widgetShare(
        'Perfil',
        this.profileGoalLabel(profile?.primaryGoal),
        `Actividad: ${this.activityLabel(profile?.activityLevel)}`,
      ),
    };
  });
  setWidgetVisibility(event: { id: DashboardWidgetId; visible: boolean }): void {
    this.store.setWidgetVisibility(event.id, event.visible);
  }
  moveWidget(event: { id: DashboardWidgetId; direction: -1 | 1 }): void {
    this.store.moveWidget(event.id, event.direction);
  }
  private nutrientWidget(code: string, fallback: string): HealthNutrientWidgetModel {
    const goal = this.store.comparisons().find((item) => item.code === code);
    return {
      consumedLabel: goal?.consumedLabel ?? fallback,
      targetLabel: goal?.targetLabel ?? null,
      differenceLabel: goal?.differenceLabel ?? 'Configura una referencia para comparar',
      progress: Math.round(Math.min(1, Math.max(0, goal?.visualRatio ?? 0)) * 100),
      route: `/app/wellness/recommendations/${code}`,
      shareText: this.widgetShare(
        goal?.label ?? code,
        goal?.consumedLabel ?? fallback,
        goal?.differenceLabel ?? 'Sin referencia configurada',
      ),
    };
  }
  widgetShare(title: string, value: string, description: string): string {
    return [
      `Health App · ${title}`,
      `Fecha: ${this.store.day()?.dateLabel ?? this.store.selectedDate()}`,
      value,
      description,
      '',
      this.dailyReport(),
    ]
      .filter(Boolean)
      .join('\n');
  }
  isMaximumGoal(code: string): boolean {
    return code === 'sugar' || code === 'sodium';
  }
  dailyReport(): string {
    const day = this.store.day();
    if (!day) return 'No hay información disponible para esta fecha.';
    const lines = [
      `Health App · ${day.dateLabel}`,
      '',
      'Resumen nutricional',
      `Energía: ${day.totals.energy}`,
      `Proteína: ${day.totals.protein ?? 'No informada'}`,
      `Carbohidratos: ${day.totals.carbohydrates ?? 'No informados'}`,
      `Grasas: ${day.totals.fat ?? 'No informadas'}`,
      '',
      'Alimentos consumidos',
    ];
    for (const meal of day.meals) {
      if (!meal.entries.length) continue;
      lines.push(`${meal.label} · ${meal.energyLabel}`);
      for (const entry of meal.entries) {
        lines.push(
          `- ${entry.name}${entry.brandName ? ` (${entry.brandName})` : ''}: ${entry.quantityLabel}, ${entry.energyLabel}${entry.macrosLabel ? `, ${entry.macrosLabel}` : ''}`,
        );
      }
    }
    if (day.empty) lines.push('- Sin alimentos registrados');
    lines.push(
      '',
      `Hidratación: ${this.store.wellnessDay().waterMl} de ${this.store.wellnessDay().waterTargetMl} ml`,
      `Estado de ánimo: ${this.moodLabel(this.store.wellnessDay().mood)}`,
      `Peso: ${this.store.wellnessDay().weightKg ? `${this.store.wellnessDay().weightKg} kg` : 'No registrado'}`,
    );
    if (this.store.comparisons().length) {
      lines.push('', 'Objetivos');
      for (const goal of this.store.comparisons()) {
        lines.push(
          `- ${goal.label}: ${goal.consumedLabel} de ${goal.targetLabel}${goal.percentageLabel ? ` (${goal.percentageLabel})` : ''}`,
        );
      }
    }
    return lines.join('\n');
  }
  private moodLabel(value: number | null): string {
    return value === 1
      ? 'Muy mal'
      : value === 2
        ? 'Bajo'
        : value === 3
          ? 'Neutral'
          : value === 4
            ? 'Bien'
            : value === 5
              ? 'Muy bien'
              : 'Registrar estado';
  }
  ionViewWillEnter(): void {
    const routeDate = this.route.snapshot.paramMap.get('date');
    void this.store.initialize(routeDate ?? undefined).then(() => {
      if (!routeDate) this.sync();
    });
  }
  previous(): void {
    void this.store.previousDay().then(() => this.sync());
  }
  next(): void {
    void this.store.nextDay().then(() => this.sync());
  }
  goToToday(): void {
    void this.store.goToToday().then(() => this.sync());
  }
  selectDate(value: string): void {
    void this.store.selectDate(value).then(() => this.sync());
  }
  async refresh(event: RefresherCustomEvent): Promise<void> {
    try {
      await this.store.refresh();
    } finally {
      await event.target.complete();
    }
  }
  private sync(): void {
    void this.router.navigate(['/app/home', this.store.selectedDate()], { replaceUrl: true });
  }
  private offsetDate(value: string, days: number): string {
    const date = new Date(`${value}T12:00:00`);
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  private average(values: readonly number[]): number {
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  }
  private profileGoalLabel(value: string | undefined): string {
    switch (value) {
      case 'maintainWeight':
        return 'Mantener el peso';
      case 'loseWeight':
        return 'Perder peso';
      case 'gainWeight':
        return 'Ganar peso';
      case 'gainMuscle':
        return 'Ganar masa muscular';
      case 'improveHabits':
        return 'Mejorar hábitos';
      default:
        return 'Configurar objetivo';
    }
  }
  private activityLabel(value: string | undefined): string {
    switch (value) {
      case 'sedentary':
        return 'Sedentaria';
      case 'light':
        return 'Ligera';
      case 'moderate':
        return 'Moderada';
      case 'active':
        return 'Activa';
      case 'veryActive':
        return 'Muy activa';
      default:
        return 'Sin configurar';
    }
  }
  private local(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
