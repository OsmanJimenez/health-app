import { DomainError } from './domain.error';

export class InvalidNutrientUnitError extends DomainError {
  constructor(nutrient: string, unit: string) {
    super('INVALID_NUTRIENT_UNIT', `Unit "${unit}" is not valid for nutrient "${nutrient}"`);
  }
}
