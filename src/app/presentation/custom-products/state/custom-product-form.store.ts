import { Injectable, computed, inject, signal } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';
import { NutrientCode, NutrientValue, NutritionProfile } from '@core/catalog/entities/nutrition';
import { CustomProduct, createServing } from '@core/catalog/entities/product';
import {
  ImageTooLargeError,
  UnsupportedImageTypeError,
} from '@core/catalog/errors/custom-product.errors';
import { CustomProductImageRepository } from '@core/catalog/repositories/product.repositories';
import {
  CreateCustomProductUseCase,
  GetCategoriesUseCase,
  GetCustomProductByIdUseCase,
  UpdateCustomProductUseCase,
} from '@core/catalog/use-cases/product.use-cases';
import { Quantity } from '@core/common/types/quantity';
import { CategoryId, ProductId } from '@core/user/value-objects/ids';

import { AuthStore } from '../../auth/state/auth.store';
import { CategoryFilterViewModel } from '../../catalog/models/catalog.view-models';
import { ProductSearchInvalidationService } from '../../products/state/product-search-invalidation.service';
import { CustomProductViewModelMapper } from '../mappers/custom-product-view-model.mapper';
import {
  CustomProductFormViewModel,
  CustomProductPresentationError,
} from '../models/custom-product.view-models';

type Status = 'idle' | 'loading' | 'ready' | 'saving' | 'saved' | 'notFound' | 'error';
type ImageStatus = 'idle' | 'selected' | 'uploading' | 'uploaded' | 'failed';
@Injectable()
export class CustomProductFormStore {
  private readonly createUseCase = inject(CreateCustomProductUseCase);
  private readonly updateUseCase = inject(UpdateCustomProductUseCase);
  private readonly getUseCase = inject(GetCustomProductByIdUseCase);
  private readonly categoryUseCase = inject(GetCategoriesUseCase);
  private readonly imageRepository = inject(CustomProductImageRepository);
  private readonly imageUrls = inject(ProductImageUrlResolver);
  private readonly auth = inject(AuthStore);
  private readonly searchInvalidation = inject(ProductSearchInvalidationService);
  private original?: CustomProduct;
  private file?: File;
  private request = 0;
  private readonly state = signal<{
    mode: 'create' | 'edit';
    status: Status;
    product: CustomProductFormViewModel | null;
    categories: readonly CategoryFilterViewModel[];
    imageStatus: ImageStatus;
    error: CustomProductPresentationError | null;
    imageMessage: string | null;
  }>({
    mode: 'create',
    status: 'idle',
    product: null,
    categories: [],
    imageStatus: 'idle',
    error: null,
    imageMessage: null,
  });
  readonly mode = computed(() => this.state().mode);
  readonly status = computed(() => this.state().status);
  readonly product = computed(() => this.state().product);
  readonly categories = computed(() => this.state().categories);
  readonly imageStatus = computed(() => this.state().imageStatus);
  readonly error = computed(() => this.state().error);
  readonly imageMessage = computed(() => this.state().imageMessage);
  async initializeCreate(): Promise<void> {
    const categories = await this.loadCategories();
    this.state.set({
      mode: 'create',
      status: 'ready',
      product: null,
      categories,
      imageStatus: 'idle',
      error: null,
      imageMessage: null,
    });
  }
  async initializeEdit(id: string): Promise<void> {
    const owner = this.auth.user()?.id;
    if (!owner || !this.valid(id)) return this.notFound();
    const request = ++this.request;
    this.state.update((value) => ({ ...value, mode: 'edit', status: 'loading' }));
    try {
      const [product, categories] = await Promise.all([
        this.getUseCase.execute(owner, ProductId.create(id)),
        this.loadCategories(),
      ]);
      if (request !== this.request) return;
      this.original = product;
      const imageUrl = product.imageReference
        ? await this.imageUrls.resolve(product.imageReference)
        : undefined;
      this.state.set({
        mode: 'edit',
        status: 'ready',
        product: CustomProductViewModelMapper.form(product, imageUrl),
        categories,
        imageStatus: 'idle',
        error: null,
        imageMessage: null,
      });
    } catch {
      this.notFound();
    }
  }
  selectImage(file: File): string {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      throw new UnsupportedImageTypeError();
    if (file.size > 5 * 1024 * 1024) throw new ImageTooLargeError();
    this.file = file;
    this.state.update((value) => ({ ...value, imageStatus: 'selected', imageMessage: null }));
    return URL.createObjectURL(file);
  }
  clearSelectedImage(): void {
    this.file = undefined;
    this.state.update((value) => ({ ...value, imageStatus: 'idle', imageMessage: null }));
  }
  async save(value: CustomProductFormViewModel): Promise<string | undefined> {
    const owner = this.auth.user()?.id;
    if (!owner || this.state().status === 'saving') return undefined;
    this.state.update((state) => ({ ...state, status: 'saving', error: null, imageMessage: null }));
    try {
      const input = this.toInput(value);
      let product: CustomProduct;
      if (this.state().mode === 'create') product = await this.createUseCase.execute(owner, input);
      else {
        if (!this.original) return undefined;
        product = await this.updateUseCase.execute(owner, {
          ...this.original,
          ...input,
          id: this.original.id,
          ownerUserId: owner,
          source: 'custom',
          active: true,
        });
      }
      if (this.file) {
        this.state.update((state) => ({ ...state, imageStatus: 'uploading' }));
        try {
          await this.imageRepository.save(owner, product.id, {
            bytes: this.file,
            mimeType: this.file.type as 'image/jpeg' | 'image/png' | 'image/webp',
            extension:
              this.file.type === 'image/png'
                ? 'png'
                : this.file.type === 'image/webp'
                  ? 'webp'
                  : 'jpg',
          });
          this.state.update((state) => ({ ...state, imageStatus: 'uploaded' }));
        } catch {
          this.state.update((state) => ({
            ...state,
            imageStatus: 'failed',
            imageMessage: 'El producto se guardó, pero no pudimos cargar la fotografía.',
          }));
        }
      }
      this.file = undefined;
      this.searchInvalidation.invalidate();
      this.state.update((state) => ({ ...state, status: 'saved' }));
      return product.id.value;
    } catch (error) {
      const duplicate = error instanceof Error && error.name === 'DuplicateBarcodeError';
      this.state.update((state) => ({
        ...state,
        status: 'ready',
        error: {
          message: duplicate
            ? 'Ya tienes un producto activo con ese código de barras.'
            : 'No pudimos guardar el producto. Revisa los datos e inténtalo nuevamente.',
        },
      }));
      return undefined;
    }
  }
  async removeImage(): Promise<boolean> {
    const owner = this.auth.user()?.id;
    if (!owner || !this.original) return false;
    try {
      await this.imageRepository.remove(owner, this.original.id);
      this.state.update((state) => ({
        ...state,
        product: state.product ? { ...state.product, imageUrl: undefined } : null,
        imageStatus: 'idle',
      }));
      return true;
    } catch {
      this.state.update((state) => ({
        ...state,
        imageMessage: 'No pudimos quitar la fotografía.',
      }));
      return false;
    }
  }
  clear(): void {
    this.request++;
    this.file = undefined;
    this.original = undefined;
  }
  private toInput(value: CustomProductFormViewModel) {
    const nutrients: NutrientValue[] = [];
    const values: readonly [
      NutrientCode,
      number | undefined,
      'kilocalorie' | 'gram' | 'milligram',
    ][] = [
      ['energyKcal', value.nutrition.energyKcal, 'kilocalorie'],
      ['protein', value.nutrition.protein, 'gram'],
      ['carbohydrates', value.nutrition.carbohydrates, 'gram'],
      ['fat', value.nutrition.fat, 'gram'],
      ['fiber', value.nutrition.fiber, 'gram'],
      ['sugar', value.nutrition.sugar, 'gram'],
      ['sodium', value.nutrition.sodium, 'milligram'],
    ];
    values.forEach(([code, amount, unit]) => {
      if (amount !== undefined && amount !== null)
        nutrients.push(NutrientValue.create(code, amount, unit));
    });
    return {
      name: value.name,
      description: value.description,
      categoryId: CategoryId.create(value.categoryId),
      brand: value.customBrandName,
      barcode: value.barcode,
      iconKey: value.iconKey,
      colorHex: value.colorHex,
      nutritionProfile: new NutritionProfile(
        Quantity.of(value.nutrition.referenceValue, value.nutrition.referenceUnit),
        nutrients,
      ),
      servings: value.servings.map((item, index) =>
        createServing({
          key: `form-${index}`,
          label: item.label,
          equivalentQuantity: Quantity.of(item.value, item.unit),
          isDefault: item.isDefault,
        }),
      ),
      imageReference: undefined,
      imageReferences: [],
    };
  }
  private async loadCategories() {
    return (await this.categoryUseCase.execute()).map((item) => ({
      id: item.id.value,
      label: item.name,
      iconKey: item.iconKey,
    }));
  }
  private notFound(): void {
    this.state.update((value) => ({ ...value, status: 'notFound' }));
  }
  private valid(id: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
  }
}
