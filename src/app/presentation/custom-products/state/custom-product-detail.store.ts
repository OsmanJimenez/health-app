import { Injectable, computed, inject, signal } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';
import {
  DeactivateCustomProductUseCase,
  GetCategoriesUseCase,
  GetCustomProductByIdUseCase,
} from '@core/catalog/use-cases/product.use-cases';
import { ProductId } from '@core/user/value-objects/ids';

import { AuthStore } from '../../auth/state/auth.store';
import { ProductSearchInvalidationService } from '../../products/state/product-search-invalidation.service';
import { CustomProductViewModelMapper } from '../mappers/custom-product-view-model.mapper';
import {
  CustomProductDetailViewModel,
  CustomProductPresentationError,
} from '../models/custom-product.view-models';

@Injectable()
export class CustomProductDetailStore {
  private readonly get = inject(GetCustomProductByIdUseCase);
  private readonly deactivateUseCase = inject(DeactivateCustomProductUseCase);
  private readonly categories = inject(GetCategoriesUseCase);
  private readonly images = inject(ProductImageUrlResolver);
  private readonly auth = inject(AuthStore);
  private readonly invalidation = inject(ProductSearchInvalidationService);
  private request = 0;
  private readonly state = signal<{
    status: 'idle' | 'loading' | 'loaded' | 'notFound' | 'error' | 'deactivating';
    product: CustomProductDetailViewModel | null;
    error: CustomProductPresentationError | null;
  }>({ status: 'idle', product: null, error: null });
  readonly status = computed(() => this.state().status);
  readonly product = computed(() => this.state().product);
  readonly error = computed(() => this.state().error);
  async load(id: string): Promise<void> {
    const owner = this.auth.user()?.id;
    if (!owner || !this.valid(id)) {
      this.state.set({ status: 'notFound', product: null, error: null });
      return;
    }
    const request = ++this.request;
    this.state.set({ status: 'loading', product: null, error: null });
    try {
      const [product, categories] = await Promise.all([
        this.get.execute(owner, ProductId.create(id)),
        this.categories.execute(),
      ]);
      const image = product.imageReference
        ? await this.images.resolve(product.imageReference)
        : undefined;
      if (request !== this.request) return;
      const category = categories.find((item) => item.id.equals(product.categoryId));
      this.state.set({
        status: 'loaded',
        product: CustomProductViewModelMapper.detail(
          product,
          category?.name ?? 'Sin categoría',
          image,
        ),
        error: null,
      });
    } catch {
      if (request === this.request)
        this.state.set({ status: 'notFound', product: null, error: null });
    }
  }
  async deactivate(): Promise<boolean> {
    const owner = this.auth.user()?.id,
      product = this.state().product;
    if (!owner || !product) return false;
    this.state.update((value) => ({ ...value, status: 'deactivating' }));
    try {
      await this.deactivateUseCase.execute(owner, ProductId.create(product.id));
      this.invalidation.invalidate();
      return true;
    } catch {
      this.state.update((value) => ({
        ...value,
        status: 'loaded',
        error: { message: 'No pudimos eliminar el producto.' },
      }));
      return false;
    }
  }
  clear(): void {
    this.request++;
    this.state.set({ status: 'idle', product: null, error: null });
  }
  private valid(id: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
  }
}
