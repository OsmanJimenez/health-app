import { Injectable, computed, inject, signal } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';
import { ProductSourceFilter } from '@core/catalog/entities/product';
import {
  GetCategoriesUseCase,
  SearchAvailableProductsUseCase,
} from '@core/catalog/use-cases/product.use-cases';
import { CategoryId } from '@core/user/value-objects/ids';

import { AuthStore } from '../../auth/state/auth.store';
import { CategoryFilterViewModel } from '../../catalog/models/catalog.view-models';
import { AvailableProductListItemViewModelMapper } from '../mappers/available-product-view-model.mapper';
import {
  AvailableProductListItemViewModel,
  ProductSearchPresentationError,
} from '../models/available-product.view-models';

import { ProductSearchInvalidationService } from './product-search-invalidation.service';

type Status = 'idle' | 'loading' | 'loaded' | 'empty' | 'error';
interface State {
  readonly status: Status;
  readonly products: readonly AvailableProductListItemViewModel[];
  readonly query: string;
  readonly sourceFilter: ProductSourceFilter;
  readonly selectedCategoryId: string | null;
  readonly categories: readonly CategoryFilterViewModel[];
  readonly offset: number;
  readonly limit: number;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly refreshing: boolean;
  readonly error: ProductSearchPresentationError | null;
}
@Injectable()
export class AvailableProductsStore {
  private readonly searchUseCase = inject(SearchAvailableProductsUseCase);
  private readonly categoriesUseCase = inject(GetCategoriesUseCase);
  private readonly images = inject(ProductImageUrlResolver);
  private readonly auth = inject(AuthStore);
  private readonly invalidation = inject(ProductSearchInvalidationService);
  private readonly state = signal<State>({
    status: 'idle',
    products: [],
    query: '',
    sourceFilter: 'all',
    selectedCategoryId: null,
    categories: [],
    offset: 0,
    limit: 20,
    hasMore: true,
    loadingMore: false,
    refreshing: false,
    error: null,
  });
  private request = 0;
  private timer?: ReturnType<typeof setTimeout>;
  private revision = -1;
  readonly status = computed(() => this.state().status);
  readonly products = computed(() => this.state().products);
  readonly query = computed(() => this.state().query);
  readonly sourceFilter = computed(() => this.state().sourceFilter);
  readonly selectedCategoryId = computed(() => this.state().selectedCategoryId);
  readonly categories = computed(() => this.state().categories);
  readonly hasMore = computed(() => this.state().hasMore);
  readonly error = computed(() => this.state().error);
  async initialize(): Promise<void> {
    const changed = this.revision !== this.invalidation.revision();
    this.revision = this.invalidation.revision();
    if (this.state().status === 'idle') this.patch({ status: 'loading' });
    if (!this.state().categories.length) {
      const categories = await this.categoriesUseCase.execute();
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
    }
    if (!this.state().products.length || changed) await this.first(false);
  }
  search(value: string): void {
    this.patch({ query: value });
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.patch({ query: value.trim().replace(/\s+/g, ' ') });
      void this.first(false);
    }, 400);
  }
  setSourceFilter(source: ProductSourceFilter): void {
    if (source === this.state().sourceFilter) return;
    this.patch({ sourceFilter: source });
    void this.first(false);
  }
  selectCategory(id: string | null): void {
    if (id === this.state().selectedCategoryId) return;
    this.patch({ selectedCategoryId: id });
    void this.first(false);
  }
  async loadMore(): Promise<void> {
    const state = this.state();
    if (state.loadingMore || !state.hasMore || state.status === 'loading') return;
    this.patch({ loadingMore: true, error: null });
    await this.page(state.offset + state.limit, true);
  }
  refresh(): Promise<void> {
    return this.first(true);
  }
  retry(): Promise<void> {
    return this.first(false);
  }
  clear(): void {
    this.request++;
    if (this.timer) clearTimeout(this.timer);
    this.state.update((value) => ({ ...value, status: 'idle', products: [] }));
  }
  private async first(refreshing: boolean): Promise<void> {
    this.patch({ status: refreshing ? this.state().status : 'loading', refreshing, error: null });
    await this.page(0, false);
  }
  private async page(offset: number, append: boolean): Promise<void> {
    const user = this.auth.user();
    if (!user) return;
    const request = ++this.request,
      state = this.state();
    try {
      const page = await this.searchUseCase.execute(user.id, {
        query: state.query || undefined,
        categoryId: state.selectedCategoryId
          ? CategoryId.create(state.selectedCategoryId)
          : undefined,
        source: state.sourceFilter,
        limit: state.limit,
        offset,
      });
      const mapped = await Promise.all(
        page.items.map(async (item) =>
          AvailableProductListItemViewModelMapper.map(
            item,
            item.primaryImagePath ? await this.images.resolve(item.primaryImagePath) : undefined,
          ),
        ),
      );
      if (request !== this.request) return;
      const all = append ? [...state.products, ...mapped] : mapped,
        products = [...new Map(all.map((item) => [item.key, item])).values()];
      this.patch({
        products,
        offset,
        hasMore: page.hasMore,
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
              : 'No pudimos cargar los productos.',
          },
        });
    }
  }
  private patch(partial: Partial<State>): void {
    this.state.update((value) => ({ ...value, ...partial }));
  }
}
