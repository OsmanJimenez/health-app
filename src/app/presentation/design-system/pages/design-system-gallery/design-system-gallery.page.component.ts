import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

import {
  HealthActivityWidgetModel,
  HealthDailySummaryWidgetModel,
  HealthQuickActionsWidgetModel,
} from '../../components/dashboard-widgets/dashboard-widget.models';
import { HealthActivityWidgetComponent } from '../../components/dashboard-widgets/health-activity-widget/health-activity-widget.component';
import { HealthDailySummaryWidgetComponent } from '../../components/dashboard-widgets/health-daily-summary-widget/health-daily-summary-widget.component';
import {
  HealthDashboardGridComponent,
  HealthDashboardGridItemComponent,
} from '../../components/dashboard-widgets/health-dashboard-grid/health-dashboard-grid.component';
import { HealthQuickActionsWidgetComponent } from '../../components/dashboard-widgets/health-quick-actions-widget/health-quick-actions-widget.component';
import { HealthButtonComponent } from '../../components/health-button/health-button.component';
import { HealthCardComponent } from '../../components/health-card/health-card.component';
import { HealthChipComponent } from '../../components/health-chip/health-chip.component';
import { HealthDateNavigatorComponent } from '../../components/health-date-navigator/health-date-navigator.component';
import { HealthHeroHeaderComponent } from '../../components/health-hero-header/health-hero-header.component';
import { HealthIconButtonComponent } from '../../components/health-icon-button/health-icon-button.component';
import { HealthMetricCardComponent } from '../../components/health-metric-card/health-metric-card.component';
import { HealthProgressComponent } from '../../components/health-progress/health-progress.component';
import { HealthStateComponent } from '../../components/health-state/health-state.component';
import { HealthTextFieldComponent } from '../../components/health-text-field/health-text-field.component';
import type { ThemePreference } from '../../theme/theme.models';
import { ThemeService } from '../../theme/theme.service';

interface TokenEntry {
  name: string;
  value: string;
  label: string;
}

@Component({
  selector: 'app-design-system-gallery-page',
  templateUrl: './design-system-gallery.page.component.html',
  styleUrls: ['./design-system-gallery.page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    HealthButtonComponent,
    HealthCardComponent,
    HealthChipComponent,
    HealthDashboardGridComponent,
    HealthDashboardGridItemComponent,
    HealthActivityWidgetComponent,
    HealthQuickActionsWidgetComponent,
    HealthDailySummaryWidgetComponent,
    HealthDateNavigatorComponent,
    HealthHeroHeaderComponent,
    HealthIconButtonComponent,
    HealthMetricCardComponent,
    HealthProgressComponent,
    HealthStateComponent,
    HealthTextFieldComponent,
  ],
})
export class DesignSystemGalleryPageComponent {
  private readonly themeService = inject(ThemeService);

  chipSelected = false;
  galleryDate = this.toLocalDate(new Date());

  readonly spacingTokens: TokenEntry[] = [
    { name: '--health-spacing-0', value: '0px', label: '0' },
    { name: '--health-spacing-1', value: '4px', label: '1' },
    { name: '--health-spacing-2', value: '8px', label: '2' },
    { name: '--health-spacing-3', value: '12px', label: '3' },
    { name: '--health-spacing-4', value: '16px', label: '4' },
    { name: '--health-spacing-6', value: '24px', label: '6' },
    { name: '--health-spacing-8', value: '32px', label: '8' },
    { name: '--health-spacing-12', value: '48px', label: '12' },
  ];

  readonly shapeTokens: TokenEntry[] = [
    { name: '--health-shape-none', value: '0px', label: 'none' },
    { name: '--health-shape-extra-small', value: '4px', label: 'xs' },
    { name: '--health-shape-small', value: '8px', label: 'sm' },
    { name: '--health-shape-medium', value: '12px', label: 'md' },
    { name: '--health-shape-large', value: '16px', label: 'lg' },
    { name: '--health-shape-extra-large', value: '28px', label: 'xl' },
    { name: '--health-shape-full', value: '9999px', label: 'full' },
  ];

  readonly elevationLevels = [0, 1, 2, 3, 4, 5];
  readonly activityWidget: HealthActivityWidgetModel = {
    dateLabel: '20 de julio de 2026',
    entryCount: 5,
    completedMealCount: 3,
    totalMealCount: 4,
    diaryRoute: '/app/diary',
    shareText: 'Actividad de ejemplo del sistema de diseño',
  };
  readonly quickActionsWidget: HealthQuickActionsWidgetModel = {
    actions: [
      {
        label: 'Registrar alimentos',
        support: 'Abrir el diario de hoy',
        icon: 'restaurant-outline',
        route: '/app/diary',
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
  };
  readonly summaryWidget: HealthDailySummaryWidgetModel = {
    energy: '1.420 kcal',
    energyProgress: 71,
    energyTargetLabel: 'de 2.000 kcal',
    energySupport: '580 kcal por debajo de la referencia',
    dateLabel: '20 de julio de 2026',
    empty: false,
    macros: [
      { label: 'Proteína', value: '82 g', icon: 'fitness-outline', tone: 'primary' },
      { label: 'Carbohidratos', value: '164 g', icon: 'nutrition-outline', tone: 'secondary' },
      { label: 'Grasas', value: '48 g', icon: 'water-outline', tone: 'tertiary' },
    ],
    goalStatus: 'available',
    goals: [
      {
        code: 'protein',
        label: 'Proteína',
        consumedLabel: '82 g',
        targetLabel: '110 g',
        percentageLabel: '75%',
        differenceLabel: '28 g por debajo de la referencia',
        coverageLabel: null,
        progress: 75,
        route: '/app/wellness/recommendations/protein',
        actionLabel: 'Ver alimentos recomendados',
      },
    ],
    diaryRoute: '/app/diary',
    historyRoute: '/app/wellness/history',
    goalsEditRoute: '/app/wellness/goals/edit',
    canConfigureGoals: true,
    shareText: 'Resumen nutricional de ejemplo del sistema de diseño',
  };

  setTheme(preference: ThemePreference): void {
    this.themeService.setPreference(preference);
  }

  onCardClick(): void {
    // Gallery demo — no business logic
  }

  onRetry(): void {
    // Gallery demo — no business logic
  }

  selectGalleryDate(value: string): void {
    this.galleryDate = value;
  }

  private toLocalDate(value: Date): string {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
  }
}
