import { ProductReference } from '../../catalog/entities/product';
import { LocalDate } from '../../common/types/date-utils';
import { FoodDiaryEntryId } from '../../user/value-objects/ids';
import { FoodDiaryEntry, MealType } from '../entities/food-log';

export type CreateFoodDiaryEntryCommand = {
  readonly productReference: ProductReference;
  readonly consumedOn: LocalDate;
  readonly mealType: MealType;
  readonly quantity:
    | { readonly mode: 'referenceAmount'; readonly amount: number }
    | { readonly mode: 'servingCount'; readonly servingId: string; readonly count: number };
};
export interface UpdateFoodDiaryEntryCommand {
  readonly entryId: FoodDiaryEntryId;
  readonly consumedOn: LocalDate;
  readonly mealType: MealType;
  readonly quantity: number;
}
export abstract class FoodDiaryRepository {
  abstract getEntries(date: LocalDate): Promise<readonly FoodDiaryEntry[]>;
  abstract getEntry(id: FoodDiaryEntryId): Promise<FoodDiaryEntry | undefined>;
  abstract createEntry(command: CreateFoodDiaryEntryCommand): Promise<FoodDiaryEntry>;
  abstract updateEntry(command: UpdateFoodDiaryEntryCommand): Promise<FoodDiaryEntry>;
  abstract deleteEntry(id: FoodDiaryEntryId): Promise<void>;
}
