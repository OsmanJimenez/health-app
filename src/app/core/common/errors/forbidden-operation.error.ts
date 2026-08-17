import { DomainError } from './domain.error';

export class ForbiddenOperationError extends DomainError {
  constructor(code: string, message: string) {
    super(code, message);
  }
}
