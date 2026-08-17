import { Clock } from '../../common/contracts/clock';
import { IdGenerator } from '../../common/contracts/id-generator';
import { ForbiddenOperationError } from '../../common/errors/forbidden-operation.error';
import { NotFoundError } from '../../common/errors/not-found.error';
import { ValidationError } from '../../common/errors/validation.error';
import { ProductId, UserId } from '../../user/value-objects/ids';
import { NutrientCode } from '../entities/nutrition';
import {
  Category,
  CustomProduct,
  Product,
  ProductReference,
  createCustomProduct,
} from '../entities/product';
import { CustomProductNotFoundError } from '../errors/custom-product.errors';
import {
  CreateCustomProductInput,
  AvailableProductSearchCriteria,
  CustomProductRepository,
  ProductRepository,
  ProductSearchCriteria,
  CategoryRepository,
} from '../repositories/product.repositories';

export interface ProductRecommendation {
  readonly reference: ProductReference;
  readonly name: string;
  readonly brand?: string;
  readonly categoryName: string;
  readonly iconKey?: string;
  readonly colorHex?: string;
  readonly nutrientCode: NutrientCode;
  readonly nutrientAmount: number;
  readonly nutrientUnit: string;
  readonly score: number;
  readonly reason: string;
}

export class RecommendProductsUseCase {
  constructor(private readonly repository: ProductRepository) {}

  async forNutrient(
    userId: UserId,
    nutrientCode: NutrientCode,
    limit = 8,
    preference: 'high' | 'low' = 'high',
  ): Promise<readonly ProductRecommendation[]> {
    const page = await this.repository.searchAvailable(userId, {
      source: 'all',
      limit: 50,
      offset: 0,
    });
    const products = await Promise.all(
      page.items.map((summary) => this.repository.getByReference(summary.reference)),
    );
    return products
      .filter((product): product is Product => !!product && product.active)
      .map((product) => this.toRecommendation(product, nutrientCode))
      .filter((item): item is ProductRecommendation => !!item)
      .sort((left, right) =>
        preference === 'high' ? right.score - left.score : left.score - right.score,
      )
      .slice(0, limit);
  }

  async similarTo(
    userId: UserId,
    reference: ProductReference,
    limit = 6,
  ): Promise<readonly ProductRecommendation[]> {
    const target = await this.repository.getByReference(reference);
    if (!target) return [];
    const page = await this.repository.searchAvailable(userId, {
      source: 'all',
      limit: 50,
      offset: 0,
    });
    const products = await Promise.all(
      page.items
        .filter((item) => item.reference.productId.value !== reference.productId.value)
        .map((item) => this.repository.getByReference(item.reference)),
    );
    const targetEnergy = target.nutritionProfile.get('energyKcal')?.value ?? 0;
    const targetProtein = target.nutritionProfile.get('protein')?.value ?? 0;
    return products
      .filter((product): product is Product => !!product && product.active)
      .map((product) => {
        const energy = product.nutritionProfile.get('energyKcal')?.value ?? 0;
        const protein = product.nutritionProfile.get('protein')?.value ?? 0;
        const sameCategory = product.categoryId.equals(target.categoryId);
        const distance =
          Math.abs(energy - targetEnergy) / Math.max(targetEnergy, 50) +
          Math.abs(protein - targetProtein) / Math.max(targetProtein, 5);
        const nutrient = this.toRecommendation(product, 'protein');
        return (
          nutrient && {
            ...nutrient,
            score: (sameCategory ? 3 : 0) + Math.max(0, 2 - distance),
            reason: sameCategory
              ? 'Misma categoría y perfil nutricional cercano'
              : 'Perfil nutricional parecido',
          }
        );
      })
      .filter((item): item is ProductRecommendation => !!item)
      .sort((left, right) => right.score - left.score)
      .slice(0, limit);
  }

  private toRecommendation(product: Product, code: NutrientCode): ProductRecommendation | null {
    const nutrient = product.nutritionProfile.get(code);
    if (!nutrient) return null;
    const reference = product.nutritionProfile.referenceQuantity;
    const score = (nutrient.value / reference.value) * 100;
    const labels: Record<NutrientCode, string> = {
      energyKcal: 'energía',
      protein: 'proteína',
      carbohydrates: 'carbohidratos',
      fat: 'grasas',
      fiber: 'fibra',
      sugar: 'azúcar',
      sodium: 'sodio',
    };
    return {
      reference: { productId: product.id, source: product.source },
      name: product.name,
      brand: product.brand,
      categoryName: '',
      iconKey: product.iconKey,
      colorHex: product.colorHex,
      nutrientCode: code,
      nutrientAmount: nutrient.value,
      nutrientUnit: nutrient.unit === 'gram' ? 'g' : nutrient.unit === 'milligram' ? 'mg' : 'kcal',
      score,
      reason: `Aporte de ${labels[code]} por ${reference.value} ${reference.unit}`,
    };
  }
}

export class SearchAvailableProductsUseCase {
  constructor(private readonly repository: ProductRepository) {}
  execute(userId: UserId, criteria: AvailableProductSearchCriteria) {
    if (criteria.limit <= 0 || criteria.limit > 50 || criteria.offset < 0) {
      throw new ValidationError('INVALID_PAGINATION', 'Limit must be 1-50 and offset non-negative');
    }
    const query = criteria.query?.trim().replace(/\s+/g, ' ') || undefined;
    return this.repository.searchAvailable(userId, { ...criteria, query });
  }
}

export class SearchGlobalProductsUseCase {
  constructor(private readonly repository: ProductRepository) {}
  execute(criteria: ProductSearchCriteria) {
    if (criteria.limit <= 0 || criteria.limit > 50 || criteria.offset < 0)
      throw new ValidationError('INVALID_PAGINATION', 'Limit must be 1-50 and offset non-negative');
    const query = criteria.query?.trim().replace(/\s+/g, ' ') || undefined;
    return this.repository.searchGlobal({ ...criteria, source: 'global', query });
  }
}

export class GetCategoriesUseCase {
  constructor(private readonly repository: CategoryRepository) {}
  execute(): Promise<readonly Category[]> {
    return this.repository.listActive();
  }
}

export class GetProductByReferenceUseCase {
  constructor(private readonly repository: ProductRepository) {}
  async execute(userId: UserId, reference: ProductReference): Promise<Product> {
    const product = await this.repository.getByReference(reference);
    if (!product) throw new NotFoundError('PRODUCT_NOT_FOUND', 'Product was not found');
    if (product.source !== reference.source) {
      throw new NotFoundError(
        'PRODUCT_NOT_FOUND',
        'Product was not found for the requested source',
      );
    }
    if (product.source === 'custom' && !product.ownerUserId.equals(userId)) {
      throw new ForbiddenOperationError(
        'PRODUCT_ACCESS_FORBIDDEN',
        'Custom product belongs to another user',
      );
    }
    return product;
  }
}

export class CreateCustomProductUseCase {
  constructor(
    private readonly repository: CustomProductRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}
  execute(ownerUserId: UserId, input: CreateCustomProductInput): Promise<CustomProduct> {
    const now = this.clock.now();
    const product = createCustomProduct({
      ...input,
      id: ProductId.create(this.ids.generate()),
      ownerUserId,
      source: 'custom',
      active: input.active ?? true,
      createdAt: now,
      updatedAt: now,
    });
    return this.repository.save(product);
  }
}

export class SearchCustomProductsUseCase {
  constructor(private readonly repository: CustomProductRepository) {}
  execute(owner: UserId, criteria: ProductSearchCriteria) {
    if (criteria.limit <= 0 || criteria.limit > 50 || criteria.offset < 0)
      throw new ValidationError('INVALID_PAGINATION', 'Limit must be 1-50 and offset non-negative');
    const query = criteria.query?.trim().replace(/\s+/g, ' ') || undefined;
    return this.repository.searchByOwner(owner, { ...criteria, source: 'custom', query });
  }
}

export class GetCustomProductByIdUseCase {
  constructor(private readonly repository: CustomProductRepository) {}
  async execute(owner: UserId, id: ProductId): Promise<CustomProduct> {
    const product = await this.repository.getById(id, owner);
    if (!product || !product.active || !product.ownerUserId.equals(owner))
      throw new CustomProductNotFoundError();
    return product;
  }
}

export class UpdateCustomProductUseCase {
  constructor(
    private readonly repository: CustomProductRepository,
    private readonly clock: Clock,
  ) {}
  async execute(owner: UserId, product: CustomProduct): Promise<CustomProduct> {
    const current = await this.repository.getById(product.id, owner);
    if (!current || !current.active || !current.ownerUserId.equals(owner))
      throw new CustomProductNotFoundError();
    return this.repository.update(
      createCustomProduct({
        ...product,
        ownerUserId: owner,
        source: 'custom',
        active: true,
        createdAt: current.createdAt,
        updatedAt: this.clock.now(),
      }),
    );
  }
}

export class DeactivateCustomProductUseCase {
  constructor(private readonly repository: CustomProductRepository) {}
  async execute(owner: UserId, id: ProductId): Promise<void> {
    const product = await this.repository.getById(id, owner);
    if (!product || !product.ownerUserId.equals(owner)) throw new CustomProductNotFoundError();
    if (product.active) await this.repository.deactivate(id, owner);
  }
}
