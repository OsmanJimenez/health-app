import { ValidationError } from '../../common/errors/validation.error';

abstract class DomainId {
  protected constructor(readonly value: string) {}

  protected static normalize(raw: string, kind: string): string {
    const value = raw.trim();
    if (!value) {
      throw new ValidationError(`INVALID_${kind.toUpperCase()}`, `${kind} cannot be empty`, kind);
    }
    return value;
  }

  toString(): string {
    return this.value;
  }
}

export class UserId extends DomainId {
  readonly #userIdBrand = true;
  static create(raw: string): UserId {
    return new UserId(this.normalize(raw, 'UserId'));
  }
  equals(other: UserId): boolean {
    return this.value === other.value && other.#userIdBrand;
  }
}

export class ProductId extends DomainId {
  readonly #productIdBrand = true;
  static create(raw: string): ProductId {
    return new ProductId(this.normalize(raw, 'ProductId'));
  }
  equals(other: ProductId): boolean {
    return this.value === other.value && other.#productIdBrand;
  }
}

export class CategoryId extends DomainId {
  readonly #categoryIdBrand = true;
  static create(raw: string): CategoryId {
    return new CategoryId(this.normalize(raw, 'CategoryId'));
  }
  equals(other: CategoryId): boolean {
    return this.value === other.value && other.#categoryIdBrand;
  }
}

export class FoodLogItemId extends DomainId {
  readonly #foodLogItemIdBrand = true;
  static create(raw: string): FoodLogItemId {
    return new FoodLogItemId(this.normalize(raw, 'FoodLogItemId'));
  }
  equals(other: FoodLogItemId): boolean {
    return this.value === other.value && other.#foodLogItemIdBrand;
  }
}

export class FoodDiaryEntryId extends DomainId {
  readonly #foodDiaryEntryIdBrand = true;
  static create(raw: string): FoodDiaryEntryId {
    return new FoodDiaryEntryId(this.normalize(raw, 'FoodDiaryEntryId'));
  }
  equals(other: FoodDiaryEntryId): boolean {
    return this.value === other.value && other.#foodDiaryEntryIdBrand;
  }
}

export class NutritionGoalId extends DomainId {
  readonly #nutritionGoalIdBrand = true;
  static create(raw: string): NutritionGoalId {
    return new NutritionGoalId(this.normalize(raw, 'NutritionGoalId'));
  }
  equals(other: NutritionGoalId): boolean {
    return this.value === other.value && other.#nutritionGoalIdBrand;
  }
}

export class NutritionGoalSetId extends DomainId {
  readonly #nutritionGoalSetIdBrand = true;
  static create(raw: string): NutritionGoalSetId {
    return new NutritionGoalSetId(this.normalize(raw, 'NutritionGoalSetId'));
  }
  equals(other: NutritionGoalSetId): boolean {
    return this.value === other.value && other.#nutritionGoalSetIdBrand;
  }
}
