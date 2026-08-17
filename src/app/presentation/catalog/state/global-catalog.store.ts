import { Injectable, computed, inject, signal } from '@angular/core';

import { ProductImageUrlResolver } from '@core/catalog/contracts/product-image-url-resolver';
import {
  GetCategoriesUseCase,
  SearchGlobalProductsUseCase,
} from '@core/catalog/use-cases/product.use-cases';
import { CategoryId } from '@core/user/value-objects/ids';

import { CatalogViewModelMapper } from '../mappers/catalog-view-model.mapper';
import {
  CatalogPresentationError,
  CategoryFilterViewModel,
  GlobalProductListItemViewModel,
} from '../models/catalog.view-models';

type Status = 'idle' | 'loading' | 'loaded' | 'empty' | 'error';
interface State {
  readonly status: Status;
  readonly products: readonly GlobalProductListItemViewModel[];
  readonly categories: readonly CategoryFilterViewModel[];
  readonly query: string;
  readonly selectedCategoryId: string | null;
  readonly offset: number;
  readonly limit: number;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly refreshing: boolean;
  readonly error: CatalogPresentationError | null;
}

@Injectable()
export class GlobalCatalogStore {
  private readonly searchProducts = inject(SearchGlobalProductsUseCase);
  private readonly getCategories = inject(GetCategoriesUseCase);
  private readonly images = inject(ProductImageUrlResolver);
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
  private requestId = 0;
  private debounce?: ReturnType<typeof setTimeout>;
  readonly status = computed(() => this.state().status);
  readonly products = computed(() => this.state().products);
  readonly categories = computed(() => this.state().categories);
  readonly query = computed(() => this.state().query);
  readonly selectedCategoryId = computed(() => this.state().selectedCategoryId);
  readonly hasMore = computed(() => this.state().hasMore);
  readonly loadingMore = computed(() => this.state().loadingMore);
  readonly refreshing = computed(() => this.state().refreshing);
  readonly error = computed(() => this.state().error);

  async initialize(): Promise<void> {
    if (this.state().status !== 'idle') return;
    try {
      const categories = await this.getCategories.execute();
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
      await this.loadFirst(false);
    } catch (error) {
      this.fail(error, false);
    }
  }

  search(query: string): void {
    const normalized = query.trim().replace(/\s+/g, ' ');
    this.patch({ query });
    if (this.debounce) clearTimeout(this.debounce);
    this.debounce = setTimeout(() => {
      this.patch({ query: normalized });
      void this.loadFirst(false);
    }, 400);
  }
  selectCategory(id: string | null): void {
    if (id === this.state().selectedCategoryId) return;
    this.patch({ selectedCategoryId: id });
    void this.loadFirst(false);
  }
  async loadMore(): Promise<void> {
    const current = this.state();
    if (current.loadingMore || !current.hasMore || current.status === 'loading') return;
    this.patch({ loadingMore: true, error: null });
    await this.loadPage(current.offset + current.limit, true);
  }
  refresh(): Promise<void> {
    return this.loadFirst(true);
  }
  retry(): Promise<void> {
    return this.loadFirst(false);
  }
  clear(): void {
    if (this.debounce) clearTimeout(this.debounce);
    this.requestId++;
    this.state.set({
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
  }
  private async loadFirst(refreshing: boolean): Promise<void> {
    this.patch({ status: refreshing ? this.state().status : 'loading', refreshing, error: null });
    await this.loadPage(0, false);
  }
  private async loadPage(offset: number, append: boolean): Promise<void> {
    const request = ++this.requestId;
    const current = this.state();
    try {
      const page = await this.searchProducts.execute({
        query: current.query || undefined,
        categoryId: current.selectedCategoryId
          ? CategoryId.create(current.selectedCategoryId)
          : undefined,
        source: 'global',
        limit: current.limit,
        offset,
      });
      const mapped = await Promise.all(
        page.items.map(async (item) =>
          CatalogViewModelMapper.list(
            item,
            item.imageReference ? await this.images.resolve(item.imageReference) : undefined,
          ),
        ),
      );
      if (request !== this.requestId) return;
      const all = append ? [...current.products, ...mapped] : mapped;
      const unique = [...new Map(all.map((item) => [item.id, item])).values()];
      this.patch({
        products: unique,
        offset,
        hasMore: page.hasMore,
        status: unique.length ? 'loaded' : 'empty',
        loadingMore: false,
        refreshing: false,
      });
    } catch (error) {
      if (request === this.requestId) this.fail(error, append);
    }
  }
  private fail(_error: unknown, append: boolean): void {
    this.patch({
      status: append ? this.state().status : 'error',
      loadingMore: false,
      refreshing: false,
      error: {
        message: append ? 'No pudimos cargar más productos.' : 'No pudimos cargar los productos.',
      },
    });
  }
  private patch(partial: Partial<State>): void {
    this.state.update((value) => ({ ...value, ...partial }));
  }
}
