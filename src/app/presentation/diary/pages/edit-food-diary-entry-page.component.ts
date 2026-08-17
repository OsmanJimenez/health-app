import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonSelectOption } from '@ionic/angular/standalone';

import { toLocalDate } from '@core/common/types/date-utils';
import { FoodDiaryEntry, MealType } from '@core/diary/entities/food-log';
import {
  GetFoodDiaryEntryUseCase,
  UpdateFoodDiaryEntryUseCase,
} from '@core/diary/use-cases/food-log.use-cases';
import { GetMealSectionsUseCase } from '@core/diary/use-cases/meal-sections.use-cases';
import { FoodDiaryEntryId } from '@core/user/value-objects/ids';

import { AuthStore } from '../../auth/state/auth.store';
import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthDateFieldComponent } from '../../design-system/components/health-date-field/health-date-field.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSelectFieldComponent } from '../../design-system/components/health-select-field/health-select-field.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { NutritionHistoryInvalidationService } from '../../nutrition-history/state/nutrition-history-invalidation.service';

@Component({
  selector: 'app-edit-food-diary-entry-page',
  imports: [
    ReactiveFormsModule,
    IonContent,
    IonSelectOption,
    HealthButtonComponent,
    HealthDateFieldComponent,
    HealthPageScaffoldComponent,
    HealthSelectFieldComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './edit-food-diary-entry-page.component.html',
  styleUrl: './edit-food-diary-entry-page.component.scss',
})
export class EditFoodDiaryEntryPageComponent {
  private readonly historyInvalidation = inject(NutritionHistoryInvalidationService);
  private readonly getMealSections = inject(GetMealSectionsUseCase);
  readonly sections = signal<Awaited<ReturnType<GetMealSectionsUseCase['execute']>>>([]);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthStore);
  private readonly getEntry = inject(GetFoodDiaryEntryUseCase);
  private readonly update = inject(UpdateFoodDiaryEntryUseCase);
  readonly entry = signal<FoodDiaryEntry | null>(null);
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly saving = signal(false);
  readonly showValidation = signal(false);
  readonly error = signal<string | null>(null);
  readonly id = this.route.snapshot.paramMap.get('entryId') ?? '';
  readonly date = this.route.snapshot.paramMap.get('date') ?? '';
  readonly back = `/app/diary/${this.date}`;
  readonly today = this.local(new Date());
  readonly form = new FormGroup({
    date: new FormControl(this.date, {
      nonNullable: true,
      validators: [(control) => Validators.required(control)],
    }),
    meal: new FormControl<MealType>('snack', { nonNullable: true }),
    quantity: new FormControl(1, {
      nonNullable: true,
      validators: [
        (control) => Validators.required(control),
        Validators.min(0.0001),
        Validators.max(100000),
      ],
    }),
  });
  ionViewWillEnter(): void {
    void this.getMealSections
      .execute()
      .then((sections) =>
        this.sections.set(
          sections.filter(
            (section) => section.active || section.mealType === this.form.controls.meal.value,
          ),
        ),
      );
    void this.load();
  }
  preview(perReference: number, item: FoodDiaryEntry): string {
    const factor = (item.calculationFactor * this.form.controls.quantity.value) / item.quantity;
    return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(
      perReference * factor,
    );
  }
  async save(): Promise<void> {
    this.showValidation.set(true);
    const user = this.auth.user();
    if (!user || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    try {
      await this.update.execute(user.id, {
        entryId: FoodDiaryEntryId.create(this.id),
        consumedOn: toLocalDate(this.form.controls.date.value),
        mealType: this.form.controls.meal.value,
        quantity: this.form.controls.quantity.value,
      });
      this.historyInvalidation.invalidate();
      await this.router.navigate(['/app/diary', this.form.controls.date.value]);
    } catch {
      this.error.set('No pudimos actualizar el registro.');
    } finally {
      this.saving.set(false);
    }
  }
  quantityError(): string | null {
    const control = this.form.controls.quantity;
    if (!control.invalid || (!this.showValidation() && !control.dirty)) return null;
    return 'La cantidad debe ser mayor que 0 y menor o igual que 100.000.';
  }
  private async load(): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      this.loadError.set('Tu sesión ya no está disponible.');
      this.loading.set(false);
      return;
    }
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const entry = await this.getEntry.execute(user.id, FoodDiaryEntryId.create(this.id));
      if (!entry) {
        this.loadError.set('Este registro ya no está disponible.');
        return;
      }
      this.entry.set(entry);
      this.form.setValue({
        date: entry.consumedOn,
        meal: entry.mealType,
        quantity: entry.quantity,
      });
    } catch {
      this.loadError.set('No pudimos cargar el registro.');
    } finally {
      this.loading.set(false);
    }
  }
  retryLoad(): void {
    void this.load();
  }
  private local(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
