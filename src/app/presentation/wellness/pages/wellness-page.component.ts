import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';

import { HealthActionTileComponent } from '../../design-system/components/health-action-tile/health-action-tile.component';
import { HealthHeroHeaderComponent } from '../../design-system/components/health-hero-header/health-hero-header.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSectionHeaderComponent } from '../../design-system/components/health-section-header/health-section-header.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { WellnessStore } from '../state/wellness.store';

@Component({
  selector: 'app-wellness-page',
  templateUrl: './wellness-page.component.html',
  styleUrl: './wellness-page.component.scss',
  imports: [
    IonContent,
    HealthActionTileComponent,
    HealthHeroHeaderComponent,
    HealthPageScaffoldComponent,
    HealthSectionHeaderComponent,
    HealthStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WellnessPageComponent {
  readonly store = inject(WellnessStore);
  readonly dailyModules = [
    {
      route: '/app/wellness/hydration',
      icon: 'water-outline',
      title: 'Hidratación',
      description: 'Agua y meta diaria',
    },
    {
      route: '/app/wellness/mood',
      icon: 'happy-outline',
      title: 'Estado de ánimo',
      description: 'Cómo te sientes hoy',
    },
    {
      route: '/app/wellness/weight',
      icon: 'body-outline',
      title: 'Peso',
      description: 'Seguimiento corporal',
    },
    {
      route: '/app/wellness/reminders',
      icon: 'alarm-outline',
      title: 'Rutinas',
      description: 'Recordatorios y hábitos',
    },
  ] as const;
  readonly nutritionModules = [
    {
      route: '/app/wellness/nutrition',
      icon: 'nutrition-outline',
      title: 'Alimentación',
      description: 'Recomendaciones para alcanzar tus objetivos',
    },
    {
      route: '/app/wellness/goals',
      icon: 'star-outline',
      title: 'Objetivos',
      description: 'Referencias nutricionales personales',
    },
  ] as const;
  readonly insightModules = [
    {
      route: '/app/wellness/progress',
      icon: 'analytics-outline',
      title: 'Progreso',
      description: 'Objetivos y evolución nutricional',
    },
    {
      route: '/app/wellness/history',
      icon: 'bar-chart-outline',
      title: 'Historial',
      description: 'Compara periodos, metas y registros',
    },
  ] as const;
  ionViewWillEnter(): void {
    void this.store.initialize();
  }
}
