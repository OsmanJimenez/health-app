import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonCheckbox,
  IonSelectOption,
} from '@ionic/angular/standalone';

import { MeasurementUnit } from '@core/common/types/units';

import { HealthButtonComponent } from '../../design-system/components/health-button/health-button.component';
import { HealthIconPickerComponent } from '../../design-system/components/health-icon-picker/health-icon-picker.component';
import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSelectFieldComponent } from '../../design-system/components/health-select-field/health-select-field.component';
import { HealthStateComponent } from '../../design-system/components/health-state/health-state.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
import { HealthTextFieldComponent } from '../../design-system/components/health-text-field/health-text-field.component';
import { HealthTextareaFieldComponent } from '../../design-system/components/health-textarea-field/health-textarea-field.component';
import { ProductFoodIconComponent } from '../../design-system/components/product-food-icon/product-food-icon.component';
import { ConfirmationService } from '../../design-system/services/confirmation.service';
import { CustomProductFormViewModel } from '../models/custom-product.view-models';
import { CustomProductFormStore } from '../state/custom-product-form.store';

type ServingForm = FormGroup<{
  label: FormControl<string>;
  value: FormControl<number | null>;
  unit: FormControl<MeasurementUnit>;
  isDefault: FormControl<boolean>;
}>;
@Component({
  selector: 'app-custom-product-form-page',
  templateUrl: './custom-product-form-page.component.html',
  styleUrls: ['./custom-product-form-page.component.scss'],
  imports: [
    ReactiveFormsModule,
    IonButton,
    IonContent,
    IonIcon,
    IonCheckbox,
    IonSelectOption,
    HealthButtonComponent,
    HealthPageScaffoldComponent,
    HealthIconPickerComponent,
    HealthSelectFieldComponent,
    HealthStateComponent,
    HealthSubpageHeaderComponent,
    HealthTextFieldComponent,
    HealthTextareaFieldComponent,
    ProductFoodIconComponent,
  ],
  providers: [CustomProductFormStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomProductFormPageComponent implements OnInit, OnDestroy {
  readonly showValidation = signal(false);
  readonly store = inject(CustomProductFormStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly confirmation = inject(ConfirmationService);
  private previewObjectUrl?: string;
  allowLeave = false;
  readonly units: readonly { value: MeasurementUnit; label: string }[] = [
    { value: 'milligram', label: 'mg' },
    { value: 'gram', label: 'g' },
    { value: 'kilogram', label: 'kg' },
    { value: 'milliliter', label: 'ml' },
    { value: 'liter', label: 'l' },
    { value: 'unit', label: 'unidad' },
    { value: 'serving', label: 'porción' },
  ];
  readonly colorPresets = [
    '#5F6F52',
    '#3E7B8A',
    '#9C5B3E',
    '#7A5C9E',
    '#B06B7B',
    '#C18A2C',
  ] as const;
  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [
        (control) => Validators.required(control),
        Validators.minLength(2),
        Validators.maxLength(120),
      ],
    }),
    categoryId: new FormControl('', {
      nonNullable: true,
      validators: [(control) => Validators.required(control)],
    }),
    customBrandName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(100)],
    }),
    barcode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^$|^\d{8,14}$/)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
    iconKey: new FormControl('utensils', { nonNullable: true }),
    colorHex: new FormControl('#5F6F52', {
      nonNullable: true,
      validators: [Validators.pattern(/^#[0-9A-F]{6}$/)],
    }),
    referenceValue: new FormControl<number | null>(100, [
      (control) => Validators.required(control),
      Validators.min(Number.EPSILON),
    ]),
    referenceUnit: new FormControl<MeasurementUnit>('gram', { nonNullable: true }),
    energyKcal: new FormControl<number | null>(null, [
      (control) => Validators.required(control),
      Validators.min(0),
    ]),
    protein: new FormControl<number | null>(null, [Validators.min(0)]),
    carbohydrates: new FormControl<number | null>(null, [Validators.min(0)]),
    fat: new FormControl<number | null>(null, [Validators.min(0)]),
    fiber: new FormControl<number | null>(null, [Validators.min(0)]),
    sugar: new FormControl<number | null>(null, [Validators.min(0)]),
    sodium: new FormControl<number | null>(null, [Validators.min(0)]),
    servings: new FormArray<ServingForm>([]),
  });
  previewUrl?: string;
  imageName?: string;
  imageSize?: string;
  imageError?: string;
  ngOnInit(): void {
    void this.initialize();
  }
  private async initialize(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('productId');
    if (id) {
      await this.store.initializeEdit(id);
      const p = this.store.product();
      if (p) this.patch(p);
    } else {
      await this.store.initializeCreate();
      const suggested = this.route.snapshot.queryParamMap.get('name')?.trim().replace(/\s+/g, ' ');
      if (suggested && suggested.length <= 120) this.form.controls.name.setValue(suggested);
    }
  }
  ngOnDestroy() {
    this.revokePreview();
    this.store.clear();
  }
  addServing() {
    if (this.form.controls.servings.length >= 10) return;
    const group = this.serving();
    this.form.controls.servings.push(group);
    queueMicrotask(() => {
      const inputs = document.querySelectorAll<HTMLInputElement>('.serving-label');
      inputs.item(inputs.length - 1)?.focus();
    });
  }
  async removeServing(index: number) {
    const group = this.form.controls.servings.at(index);
    if (group.dirty) {
      const ok = await this.confirmation.confirm({
        title: '¿Quitar esta porción?',
        description: 'Los cambios de esta porción se perderán.',
        confirmLabel: 'Quitar',
      });
      if (ok) this.form.controls.servings.removeAt(index);
    } else this.form.controls.servings.removeAt(index);
  }
  defaultChanged(index: number, checked: boolean) {
    if (checked)
      this.form.controls.servings.controls.forEach((item, i) =>
        item.controls.isDefault.setValue(i === index, { emitEvent: false }),
      );
  }
  imageSelected(event: Event) {
    const input = event.target as HTMLInputElement,
      file = input.files?.[0];
    if (!file) return;
    this.imageError = undefined;
    try {
      this.revokePreview();
      this.previewUrl = this.store.selectImage(file);
      this.previewObjectUrl = this.previewUrl;
      this.imageName = file.name;
      this.imageSize = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
      this.form.markAsDirty();
    } catch (error) {
      this.imageError =
        error instanceof Error && error.name === 'ImageTooLargeError'
          ? 'La imagen debe pesar máximo 5 MB.'
          : 'Selecciona una imagen JPG, PNG o WebP.';
      input.value = '';
    }
  }
  clearImage() {
    this.revokePreview();
    this.previewUrl = undefined;
    this.imageName = undefined;
    this.imageSize = undefined;
    this.store.clearSelectedImage();
    this.form.markAsDirty();
  }
  setColor(value: string): void {
    this.form.controls.colorHex.setValue(value);
    this.form.markAsDirty();
  }
  async removeExistingImage() {
    if (await this.store.removeImage()) {
      this.previewUrl = undefined;
    }
  }
  async save() {
    this.showValidation.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalid();
      return;
    }
    const v = this.form.getRawValue();
    const model: CustomProductFormViewModel = {
      id: this.store.product()?.id,
      name: v.name,
      description: v.description || undefined,
      categoryId: v.categoryId,
      customBrandName: v.customBrandName || undefined,
      barcode: v.barcode || undefined,
      iconKey: v.iconKey,
      colorHex: v.colorHex.toUpperCase(),
      nutrition: {
        referenceValue: v.referenceValue!,
        referenceUnit: v.referenceUnit,
        energyKcal: v.energyKcal!,
        protein: v.protein ?? undefined,
        carbohydrates: v.carbohydrates ?? undefined,
        fat: v.fat ?? undefined,
        fiber: v.fiber ?? undefined,
        sugar: v.sugar ?? undefined,
        sodium: v.sodium ?? undefined,
      },
      servings: v.servings.map((item) => ({
        label: item.label,
        value: item.value!,
        unit: item.unit,
        isDefault: item.isDefault,
      })),
    };
    const id = await this.store.save(model);
    if (id) {
      this.allowLeave = true;
      await this.router.navigate(['/app/products/mine', id]);
    }
  }
  canLeave(): boolean | Promise<boolean> {
    if (this.allowLeave || !this.form.dirty) return true;
    return this.confirmation.confirm({
      title: '¿Descartar cambios?',
      description: 'Tienes cambios sin guardar en este producto.',
      confirmLabel: 'Descartar',
    });
  }
  private serving(value?: {
    label: string;
    value: number;
    unit: MeasurementUnit;
    isDefault: boolean;
  }): ServingForm {
    return new FormGroup({
      label: new FormControl(value?.label ?? '', {
        nonNullable: true,
        validators: [(control) => Validators.required(control), Validators.maxLength(80)],
      }),
      value: new FormControl<number | null>(value?.value ?? null, [
        (control) => Validators.required(control),
        Validators.min(Number.EPSILON),
      ]),
      unit: new FormControl<MeasurementUnit>(value?.unit ?? 'gram', { nonNullable: true }),
      isDefault: new FormControl(value?.isDefault ?? false, { nonNullable: true }),
    });
  }
  private patch(p: CustomProductFormViewModel) {
    this.form.patchValue({
      name: p.name,
      description: p.description ?? '',
      categoryId: p.categoryId,
      customBrandName: p.customBrandName ?? '',
      barcode: p.barcode ?? '',
      iconKey: p.iconKey ?? 'utensils',
      colorHex: p.colorHex ?? '#5F6F52',
      referenceValue: p.nutrition.referenceValue,
      referenceUnit: p.nutrition.referenceUnit,
      energyKcal: p.nutrition.energyKcal,
      protein: p.nutrition.protein ?? null,
      carbohydrates: p.nutrition.carbohydrates ?? null,
      fat: p.nutrition.fat ?? null,
      fiber: p.nutrition.fiber ?? null,
      sugar: p.nutrition.sugar ?? null,
      sodium: p.nutrition.sodium ?? null,
    });
    p.servings.forEach((item) => this.form.controls.servings.push(this.serving(item)));
    this.previewUrl = p.imageUrl;
    this.form.markAsPristine();
  }
  private focusFirstInvalid() {
    queueMicrotask(() => document.querySelector<HTMLElement>('form .ng-invalid')?.focus());
  }
  private revokePreview() {
    if (this.previewObjectUrl) URL.revokeObjectURL(this.previewObjectUrl);
    this.previewObjectUrl = undefined;
  }
}
