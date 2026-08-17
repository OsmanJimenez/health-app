import { DomainError } from './domain.error';

export class NotFoundError extends DomainError {
  constructor(
    code: string,
    message: string,
    readonly resourceId?: string,
  ) {
    super(code, message);
  }
}
