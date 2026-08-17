import { MealSection } from '../entities/food-log';
export abstract class MealSectionsRepository {
  abstract list(): Promise<readonly MealSection[]>;
  abstract save(input: {
    readonly id?: string;
    readonly name: string;
    readonly sortOrder: number;
    readonly active: boolean;
  }): Promise<string>;
}
