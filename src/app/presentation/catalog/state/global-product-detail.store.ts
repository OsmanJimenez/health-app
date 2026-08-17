import { Injectable, computed, inject, signal } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';
import {
  GetCategoriesUseCase,
  GetProductByReferenceUseCase,
} from '@core/catalog/use-cases/product.use-cases';
import { ProductId, UserId } from '@core/user/value-objects/ids';

import { CatalogViewModelMapper } from '../mappers/catalog-view-model.mapper';
import {
  CatalogPresentationError,
  GlobalProductDetailViewModel,
} from '../models/catalog.view-models';

type Status = 'idle' | 'loading' | 'loaded' | 'notFound' | 'error';
@Injectable()
export class GlobalProductDetailStore {
  private readonly getProduct = inject(GetProductByReferenceUseCase);
  private readonly getCategories = inject(GetCategoriesUseCase);
  private readonly images = inject(ProductImageUrlResolver);
  private readonly state = signal<{
    status: Status;
    product: GlobalProductDetailViewModel | null;
    error: CatalogPresentationError | null;
  }>({ status: 'idle', product: null, error: null });
  private requestId = 0;
  private lastId?: string;
  readonly status = computed(() => this.state().status);
  readonly product = computed(() => this.state().product);
  readonly error = computed(() => this.state().error);

  async load(id: string): Promise<void> {
    const clean = id.trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(clean)) {
      this.state.set({ status: 'notFound', product: null, error: null });
      return;
    }
    this.lastId = clean;
    const request = ++this.requestId;
    this.state.set({ status: 'loading', product: null, error: null });
    try {
      const [product, categories] = await Promise.all([
        this.getProduct.execute(UserId.create('00000000-0000-4000-8000-000000000000'), {
          productId: ProductId.create(clean),
          source: 'global',
        }),
        this.getCategories.execute(),
      ]);
      if (request !== this.requestId || product.source !== 'global') return;
      const urls = (
        await Promise.all((product.imageReferences ?? []).map((path) => this.images.resolve(path)))
      ).filter((url): url is string => !!url);
      const category = categories.find((item) => item.id.equals(product.categoryId));
      this.state.set({
        status: 'loaded',
        product: CatalogViewModelMapper.detail(product, category?.name ?? 'Sin categoría', urls),
        error: null,
      });
    } catch (error) {
      if (request !== this.requestId) return;
      const notFound = error instanceof Error && error.name === 'NotFoundError';
      this.state.set({
        status: notFound ? 'notFound' : 'error',
        product: null,
        error: notFound ? null : { message: 'No pudimos cargar este producto.' },
      });
    }
  }
  retry(): Promise<void> {
    return this.lastId ? this.load(this.lastId) : Promise.resolve();
  }
  clear(): void {
    this.requestId++;
    this.state.set({ status: 'idle', product: null, error: null });
  }
}
