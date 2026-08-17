import { ProductReference } from '../../catalog/entities/product';
import { GetProductByReferenceUseCase } from '../../catalog/use-cases/product.use-cases';
import { ValidationError } from '../../common/errors/validation.error';
import { LocalDate, validateLocalDate } from '../../common/types/date-utils';
import { FoodDiaryEntryId, UserId } from '../../user/value-objects/ids';
import { FoodDiaryDay, MEAL_TYPES, MealType } from '../entities/food-log';
import {
  CreateFoodDiaryEntryCommand,
  FoodDiaryRepository,
  UpdateFoodDiaryEntryCommand,
} from '../repositories/food-log.repository';
import {
  DailyNutritionSummaryCalculator,
  NutritionQuantityCalculator,
} from '../services/daily-nutrition-summary-calculator';

export abstract class LocalDateProvider {
  abstract today(): LocalDate;
}

function validateDate(date: LocalDate, today: LocalDate): void {
  validateLocalDate(date);
  if (date > today) throw new ValidationError('FUTURE_DIARY_DATE', 'Future dates are not allowed');
}
function validateMeal(meal: MealType): void {
  if (!MEAL_TYPES.includes(meal) && !/^custom:[0-9a-f-]{36}$/i.test(meal))
    throw new ValidationError('INVALID_MEAL_TYPE', 'Invalid meal');
}
function validateQuantity(value: number): void {
  if (!Number.isFinite(value) || value <= 0 || value > 100000) {
    throw new ValidationError('INVALID_CONSUMPTION_QUANTITY', 'Invalid consumption quantity');
  }
}

export class GetFoodDiaryDayUseCase {
  constructor(
    private readonly repository: FoodDiaryRepository,
    private readonly dates: LocalDateProvider,
    private readonly totals: DailyNutritionSummaryCalculator,
  ) {}
  async execute(_userId: UserId, date: LocalDate): Promise<FoodDiaryDay> {
    validateDate(date, this.dates.today());
    const entries = await this.repository.getEntries(date);
    return {
      date,
      entryCount: entries.length,
      meals: [
        ...MEAL_TYPES,
        ...new Set(
          entries.map((entry) => entry.mealType).filter((type) => !MEAL_TYPES.includes(type)),
        ),
      ].map((type) => {
        const mealEntries = entries.filter((entry) => entry.mealType === type);
        return { type, entries: mealEntries, totals: this.totals.calculate(mealEntries) };
      }),
      totals: this.totals.calculate(entries),
    };
  }
}
export class CreateFoodDiaryEntryUseCase {
  constructor(
    private readonly repository: FoodDiaryRepository,
    private readonly dates: LocalDateProvider,
  ) {}
  execute(_userId: UserId, command: CreateFoodDiaryEntryCommand) {
    validateDate(command.consumedOn, this.dates.today());
    validateMeal(command.mealType);
    validateQuantity(
      command.quantity.mode === 'referenceAmount'
        ? command.quantity.amount
        : command.quantity.count,
    );
    return this.repository.createEntry(command);
  }
}
export class UpdateFoodDiaryEntryUseCase {
  constructor(
    private readonly repository: FoodDiaryRepository,
    private readonly dates: LocalDateProvider,
  ) {}
  execute(_userId: UserId, command: UpdateFoodDiaryEntryCommand) {
    validateDate(command.consumedOn, this.dates.today());
    validateMeal(command.mealType);
    validateQuantity(command.quantity);
    return this.repository.updateEntry(command);
  }
}
export class DeleteFoodDiaryEntryUseCase {
  constructor(private readonly repository: FoodDiaryRepository) {}
  execute(_userId: UserId, entryId: FoodDiaryEntryId): Promise<void> {
    return this.repository.deleteEntry(entryId);
  }
}
export class GetFoodDiaryEntryUseCase {
  constructor(private readonly repository: FoodDiaryRepository) {}
  execute(_userId: UserId, id: FoodDiaryEntryId) {
    return this.repository.getEntry(id);
  }
}
export class CalculateFoodDiaryPreviewUseCase {
  constructor(
    private readonly products: GetProductByReferenceUseCase,
    private readonly calculator: NutritionQuantityCalculator,
  ) {}
  async execute(
    userId: UserId,
    reference: ProductReference,
    quantity:
      | { readonly mode: 'referenceAmount'; readonly amount: number }
      | { readonly mode: 'servingCount'; readonly servingId: string; readonly count: number },
  ) {
    const product = await this.products.execute(userId, reference);
    const factor =
      quantity.mode === 'referenceAmount'
        ? this.calculator.factorForReference(product.nutritionProfile, quantity.amount)
        : this.calculator.factorForServing(
            product.nutritionProfile,
            product.servings.find((item) => item.key === quantity.servingId) ??
              (() => {
                throw new ValidationError('INVALID_SERVING_SELECTION', 'Serving is unavailable');
              })(),
            quantity.count,
          );
    return { product, factor, nutrients: this.calculator.totals(product.nutritionProfile, factor) };
  }
}
