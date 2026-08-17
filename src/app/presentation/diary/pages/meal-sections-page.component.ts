import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonItem, IonLabel, IonList } from '@ionic/angular/standalone';

import { MealSection } from '@core/diary/entities/food-log';
import {
  GetMealSectionsUseCase,
  SaveMealSectionUseCase,
} from '@core/diary/use-cases/meal-sections.use-cases';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
@Component({
  selector: 'app-meal-sections-page',
  imports: [
    FormsModule,
    IonContent,
    IonItem,
    IonLabel,
    IonList,
    HealthButtonComponent,
    HealthPageScaffoldComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './meal-sections-page.component.html',
  styleUrl: './meal-sections-page.component.scss',
})
export class MealSectionsPageComponent {
  private readonly get = inject(GetMealSectionsUseCase);
  private readonly saveUseCase = inject(SaveMealSectionUseCase);
  readonly sections = signal<readonly MealSection[]>([]);
  readonly editing = signal<MealSection | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  name = '';
  constructor() {
    void this.load();
  }
  async load() {
    this.sections.set((await this.get.execute()).filter((section) => section.active));
  }
  edit(section: MealSection) {
    this.editing.set(section);
    this.name = section.name;
  }
  cancel() {
    this.editing.set(null);
    this.name = '';
  }
  async save() {
    if (this.name.trim().length < 2) {
      this.error.set('Escribe un nombre de al menos 2 caracteres.');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    try {
      const current = this.editing();
      await this.saveUseCase.execute({
        id: current?.id,
        name: this.name,
        sortOrder: current?.sortOrder ?? this.sections().length + 10,
      });
      this.cancel();
      await this.load();
    } catch {
      this.error.set('No pudimos guardar esta sección. Usa un nombre diferente.');
    } finally {
      this.saving.set(false);
    }
  }
  async deactivate(section: MealSection) {
    await this.saveUseCase.execute({
      id: section.id,
      name: section.name,
      sortOrder: section.sortOrder,
      active: false,
    });
    await this.load();
  }
}
