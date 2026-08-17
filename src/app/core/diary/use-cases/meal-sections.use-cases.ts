import { ValidationError } from '../../common/errors/validation.error';
import { MealSectionsRepository } from '../repositories/meal-sections.repository';
export class GetMealSectionsUseCase {
  constructor(private readonly repository: MealSectionsRepository) {}
  execute() {
    return this.repository.list();
  }
}
export class SaveMealSectionUseCase {
  constructor(private readonly repository: MealSectionsRepository) {}
  execute(input: {
    readonly id?: string;
    readonly name: string;
    readonly sortOrder: number;
    readonly active?: boolean;
  }) {
    const name = input.name.trim().replace(/\s+/g, ' ');
    if (name.length < 2 || name.length > 40)
      throw new ValidationError(
        'INVALID_MEAL_SECTION_NAME',
        'Meal section name must contain 2-40 characters',
      );
    return this.repository.save({ ...input, name, active: input.active ?? true });
  }
}
