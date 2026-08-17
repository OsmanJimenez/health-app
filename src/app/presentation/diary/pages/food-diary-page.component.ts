import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addCircleOutline } from 'ionicons/icons';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthDateNavigatorComponent } from '../../design-system/components/health-date-navigator/health-date-navigator.component';
import { HealthHeroHeaderComponent } from '../../design-system/components/health-hero-header/health-hero-header.component';
import { HealthIconButtonComponent } from '../../design-system/components/health-icon-button/health-icon-button.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSectionHeaderComponent } from '../../design-system/components/health-section-header/health-section-header.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { ConfirmationService } from '../../design-system/services/confirmation.service';
import { FoodDiaryEntryCardComponent } from '../components/food-diary-entry-card.component';
import { FoodDiaryStore } from '../state/food-diary.store';

@Component({
  selector: 'app-food-diary-page',
  imports: [
    IonButton,
    IonContent,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    HealthButtonComponent,
    HealthStateComponent,
    HealthDateNavigatorComponent,
    HealthHeroHeaderComponent,
    HealthIconButtonComponent,
    HealthPageScaffoldComponent,
    HealthSectionHeaderComponent,
    FoodDiaryEntryCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './food-diary-page.component.html',
  styleUrl: './food-diary-page.component.scss',
})
export class FoodDiaryPageComponent {
  readonly addCircleOutlineIcon = addCircleOutline;
  readonly store = inject(FoodDiaryStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly confirmation = inject(ConfirmationService);
  readonly today = this.local(new Date());
  readonly entryCount = computed(
    () => this.store.day()?.meals.reduce((total, meal) => total + meal.entries.length, 0) ?? 0,
  );
  readonly populatedMealCount = computed(
    () => this.store.day()?.meals.filter((meal) => meal.entries.length > 0).length ?? 0,
  );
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
  selectDate(value: string): void {
    void this.store.selectDate(value).then(() => this.sync());
  }
  goToToday(): void {
    void this.store.goToToday().then(() => this.sync());
  }
  add(meal: string): void {
    void this.router.navigate(['/app/diary', this.store.selectedDate(), 'add'], {
      queryParams: { meal },
    });
  }
  organizeMeals(): void {
    void this.router.navigate(['/app/diary/sections']);
  }
  edit(id: string): void {
    void this.router.navigate(['/app/diary', this.store.selectedDate(), 'entry', id, 'edit']);
  }
  async remove(id: string): Promise<void> {
    const confirmed = await this.confirmation.confirm({
      title: '¿Eliminar este registro?',
      description: 'Se eliminará del diario de este día.',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (confirmed) void this.store.deleteEntry(id);
  }
  async refresh(event: RefresherCustomEvent): Promise<void> {
    try {
      await this.store.refresh();
    } finally {
      await event.target.complete();
    }
  }
  private sync(): void {
    void this.router.navigate(['/app/diary', this.store.selectedDate()], { replaceUrl: true });
  }
  private local(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
