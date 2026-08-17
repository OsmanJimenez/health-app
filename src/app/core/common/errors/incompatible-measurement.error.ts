import { DomainError } from './domain.error';

export class IncompatibleMeasurementError extends DomainError {
  constructor(message: string) {
    super('INCOMPATIBLE_MEASUREMENT', message);
  }
}
