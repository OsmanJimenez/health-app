import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonRadio,
  IonRadioGroup,
  IonSelectOption,
} from '@ionic/angular/standalone';

import { Product, ProductSource } from '@core/catalog/entities/product';
import { GetProductByReferenceUseCase } from '@core/catalog/use-cases/product.use-cases';
import { toLocalDate } from '@core/common/types/date-utils';
import { CreateFoodDiaryEntryUseCase } from '@core/diary/use-cases/food-log.use-cases';
import { GetMealSectionsUseCase } from '@core/diary/use-cases/meal-sections.use-cases';
import { ProductId } from '@core/user/value-objects/ids';

import { AuthStore } from '../../auth/state/auth.store';
import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthDateFieldComponent } from '../../design-system/components/health-date-field/health-date-field.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSelectFieldComponent } from '../../design-system/components/health-select-field/health-select-field.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { NutritionHistoryInvalidationService } from '../../nutrition-history/state/nutrition-history-invalidation.service';

type Meal = string;
type Mode = 'referenceAmount' | 'servingCount';
@Component({
  selector: 'app-add-food-diary-entry-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonButton,
    IonContent,
    IonRadio,
    IonRadioGroup,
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
  templateUrl: './add-food-diary-entry-page.component.html',
  styleUrl: './add-food-diary-entry-page.component.scss',
})
export class AddFoodDiaryEntryPageComponent {
  private readonly historyInvalidation = inject(NutritionHistoryInvalidationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthStore);
  private readonly getProduct = inject(GetProductByReferenceUseCase);
  private readonly create = inject(CreateFoodDiaryEntryUseCase);
  private readonly getMealSections = inject(GetMealSectionsUseCase);
  readonly sections = signal<Awaited<ReturnType<GetMealSectionsUseCase['execute']>>>([]);
  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly showValidation = signal(false);
  readonly error = signal<string | null>(null);
  readonly loadError = signal('Revisa tu conexión e inténtalo nuevamente.');
  readonly date = this.route.snapshot.paramMap.get('date') ?? '';
  readonly source = this.route.snapshot.paramMap.get('source') as ProductSource;
  readonly id = this.route.snapshot.paramMap.get('productId') ?? '';
  readonly picker = `/app/diary/${this.date}/add`;
  readonly today = this.local(new Date());
  readonly form = new FormGroup({
    date: new FormControl(this.date, {
      nonNullable: true,
      validators: [(control) => Validators.required(control)],
    }),
    meal: new FormControl<Meal>(this.meal(), { nonNullable: true }),
    mode: new FormControl<Mode>('referenceAmount', { nonNullable: true }),
    servingId: new FormControl('', { nonNullable: true }),
    quantity: new FormControl(1, {
      nonNullable: true,
      validators: [
        (control) => Validators.required(control),
        Validators.min(0.0001),
        Validators.max(100000),
      ],
    }),
  });
  readonly compatibleServings = computed(() => {
    const product = this.product();
    return (
      product?.servings.filter(
        (serving) =>
          serving.equivalentQuantity.dimension ===
          product.nutritionProfile.referenceQuantity.dimension,
      ) ?? []
    );
  });
  preview() {
    const product = this.product();
    const quantity = this.form.controls.quantity.value;
    if (!product || !Number.isFinite(quantity) || quantity <= 0) return null;
    let factor = quantity / product.nutritionProfile.referenceQuantity.value;
    if (this.form.controls.mode.value === 'servingCount') {
      const serving = this.compatibleServings().find(
        (item) => item.key === this.form.controls.servingId.value,
      );
      if (!serving) return null;
      factor =
        (quantity * serving.equivalentQuantity.toBaseValue()) /
        product.nutritionProfile.referenceQuantity.toBaseValue();
    }
    return product.nutritionProfile.nutrients.map((item) => ({
      ...item,
      value: item.value * factor,
    }));
  }
  ionViewWillEnter(): void {
    void this.getMealSections
      .execute()
      .then((sections) => this.sections.set(sections.filter((section) => section.active)));
    void this.load();
  }
  async save(): Promise<void> {
    this.showValidation.set(true);
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const user = this.auth.user();
    if (!user) return;
    this.saving.set(true);
    this.error.set(null);
    try {
      const mode = this.form.controls.mode.value;
      await this.create.execute(user.id, {
        productReference: { productId: ProductId.create(this.id), source: this.source },
        consumedOn: toLocalDate(this.form.controls.date.value),
        mealType: this.form.controls.meal.value,
        quantity:
          mode === 'referenceAmount'
            ? { mode, amount: this.form.controls.quantity.value }
            : {
                mode,
                servingId: this.form.controls.servingId.value,
                count: this.form.controls.quantity.value,
              },
      });
      this.historyInvalidation.invalidate();
      await this.router.navigate(['/app/diary', this.form.controls.date.value]);
    } catch {
      this.error.set('No pudimos guardar el registro. Revisa tu conexión e inténtalo nuevamente.');
    } finally {
      this.saving.set(false);
    }
  }
  quantityError(): string | null {
    const control = this.form.controls.quantity;
    if (!control.invalid || (!this.showValidation() && !control.dirty)) return null;
    return 'La cantidad debe ser mayor que 0 y menor o igual que 100.000.';
  }
  unit(value: string): string {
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
  format(value: number): string {
    return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(value);
  }
  nutrientLabel(code: string): string {
    return (
      (
        {
          energyKcal: 'Energía',
          protein: 'Proteína',
          carbohydrates: 'Carbohidratos',
          fat: 'Grasas',
          fiber: 'Fibra',
          sugar: 'Azúcar',
          sodium: 'Sodio',
        } as Record<string, string>
      )[code] ?? code
    );
  }
  private async load(): Promise<void> {
    const user = this.auth.user();
    if (!user) return;
    try {
      this.loading.set(true);
      this.product.set(null);
      const product = await this.getProduct.execute(user.id, {
        productId: ProductId.create(this.id),
        source: this.source,
      });
      this.product.set(product);
      const first = this.compatibleServings()[0];
      if (first) this.form.controls.servingId.setValue(first.key);
    } catch (error) {
      this.loadError.set(
        error instanceof Error && error.name === 'NotFoundError'
          ? 'Este producto ya no está disponible para registros nuevos.'
          : 'No fue posible consultar el producto. Revisa tu sesión o conexión.',
      );
    } finally {
      this.loading.set(false);
    }
  }
  retryLoad(): void {
    void this.load();
  }
  private meal(): Meal {
    const value = this.route.snapshot.queryParamMap.get('meal');
    return value &&
      (/^custom:[0-9a-f-]{36}$/i.test(value) ||
        ['breakfast', 'lunch', 'dinner', 'snack'].includes(value))
      ? value
      : 'snack';
  }
  private local(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
