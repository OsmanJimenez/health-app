import { Injectable, computed, inject, signal } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';
import {
  GetCategoriesUseCase,
  SearchCustomProductsUseCase,
} from '@core/catalog/use-cases/product.use-cases';
import { CategoryId } from '@core/user/value-objects/ids';

import { AuthStore } from '../../auth/state/auth.store';
import { CategoryFilterViewModel } from '../../catalog/models/catalog.view-models';
import { ProductSearchInvalidationService } from '../../products/state/product-search-invalidation.service';
import { CustomProductViewModelMapper } from '../mappers/custom-product-view-model.mapper';
import {
  CustomProductListItemViewModel,
  CustomProductPresentationError,
} from '../models/custom-product.view-models';

type Status = 'idle' | 'loading' | 'loaded' | 'empty' | 'error';
interface State {
  readonly status: Status;
  readonly products: readonly CustomProductListItemViewModel[];
  readonly categories: readonly CategoryFilterViewModel[];
  readonly query: string;
  readonly selectedCategoryId: string | null;
  readonly offset: number;
  readonly limit: number;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly refreshing: boolean;
  readonly error: CustomProductPresentationError | null;
}
@Injectable()
export class MyProductsStore {
  private readonly searchUseCase = inject(SearchCustomProductsUseCase);
  private readonly categoryUseCase = inject(GetCategoriesUseCase);
  private readonly imageUrls = inject(ProductImageUrlResolver);
  private readonly auth = inject(AuthStore);
  private readonly invalidation = inject(ProductSearchInvalidationService);
  private readonly state = signal<State>({
    status: 'idle',
    products: [],
    categories: [],
    query: '',
    selectedCategoryId: null,
    offset: 0,
    limit: 20,
    hasMore: true,
    loadingMore: false,
    refreshing: false,
    error: null,
  });
  private request = 0;
  private revision = -1;
  private timer?: ReturnType<typeof setTimeout>;
  readonly status = computed(() => this.state().status);
  readonly products = computed(() => this.state().products);
  readonly categories = computed(() => this.state().categories);
  readonly query = computed(() => this.state().query);
  readonly selectedCategoryId = computed(() => this.state().selectedCategoryId);
  readonly hasMore = computed(() => this.state().hasMore);
  readonly error = computed(() => this.state().error);
  async initialize(): Promise<void> {
    const changed = this.revision !== this.invalidation.revision();
    this.revision = this.invalidation.revision();
    if (this.state().status !== 'idle' && !changed) return;
    const categories = await this.categoryUseCase.execute();
    this.patch({
      categories: [
        { id: null, label: 'Todas' },
        ...categories.map((item) => ({
          id: item.id.value,
          label: item.name,
          iconKey: item.iconKey,
        })),
      ],
    });
    await this.first(false);
  }
  search(value: string): void {
    this.patch({ query: value });
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.patch({ query: value.trim().replace(/\s+/g, ' ') });
      void this.first(false);
    }, 400);
  }
  selectCategory(id: string | null): void {
    if (id === this.state().selectedCategoryId) return;
    this.patch({ selectedCategoryId: id });
    void this.first(false);
  }
  async loadMore(): Promise<void> {
    const state = this.state();
    if (!state.hasMore || state.loadingMore) return;
    this.patch({ loadingMore: true });
    await this.page(state.offset + state.limit, true);
  }
  refresh(): Promise<void> {
    return this.first(true);
  }
  retry(): Promise<void> {
    return this.first(false);
  }
  removeProductFromView(id: string): void {
    const products = this.state().products.filter((item) => item.id !== id);
    this.patch({ products, status: products.length ? 'loaded' : 'empty' });
  }
  clear(): void {
    this.request++;
    if (this.timer) clearTimeout(this.timer);
  }
  private async first(refreshing: boolean): Promise<void> {
    this.patch({ status: refreshing ? this.state().status : 'loading', refreshing, error: null });
    await this.page(0, false);
  }
  private async page(offset: number, append: boolean): Promise<void> {
    const owner = this.auth.user()?.id;
    if (!owner) return;
    const request = ++this.request;
    const state = this.state();
    try {
      const result = await this.searchUseCase.execute(owner, {
        query: state.query || undefined,
        categoryId: state.selectedCategoryId
          ? CategoryId.create(state.selectedCategoryId)
          : undefined,
        source: 'custom',
        limit: state.limit,
        offset,
      });
      const mapped = await Promise.all(
        result.items.map(async (item) =>
          CustomProductViewModelMapper.list(
            item,
            item.imageReference ? await this.imageUrls.resolve(item.imageReference) : undefined,
          ),
        ),
      );
      if (request !== this.request) return;
      const all = append ? [...state.products, ...mapped] : mapped;
      const products = [...new Map(all.map((item) => [item.id, item])).values()];
      this.patch({
        products,
        offset,
        hasMore: result.hasMore,
        status: products.length ? 'loaded' : 'empty',
        loadingMore: false,
        refreshing: false,
        error: null,
      });
    } catch {
      if (request === this.request)
        this.patch({
          status: append ? state.status : 'error',
          loadingMore: false,
          refreshing: false,
          error: {
            message: append
              ? 'No pudimos cargar más productos.'
              : 'No pudimos cargar tus productos.',
          },
        });
    }
  }
  private patch(partial: Partial<State>): void {
    this.state.update((value) => ({ ...value, ...partial }));
  }
}
