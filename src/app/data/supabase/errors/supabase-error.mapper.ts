import { PostgrestError } from '@supabase/supabase-js';

import {
  DuplicateBarcodeError,
  CustomProductNotFoundError,
} from '@core/catalog/errors/custom-product.errors';
import { ForbiddenOperationError } from '@core/common/errors/forbidden-operation.error';
import { NotFoundError } from '@core/common/errors/not-found.error';
import { ValidationError } from '@core/common/errors/validation.error';

export class SupabasePersistenceError extends Error {
  constructor(
    readonly code: string,
    readonly operation: string,
    message: string,
  ) {
    super(message);
    this.name = 'SupabasePersistenceError';
  }
}

export class SupabaseErrorMapper {
  static map(error: PostgrestError, operation: string): Error {
    if (error.message.includes('duplicate_barcode')) return new DuplicateBarcodeError();
    if (error.code === 'P0002' || error.message.includes('product_not_found'))
      return new CustomProductNotFoundError();
    if (error.code === 'PGRST116')
      return new NotFoundError('RECORD_NOT_FOUND', `No record found during ${operation}`);
    if (error.code === '42501')
      return new ForbiddenOperationError(
        'PERSISTENCE_FORBIDDEN',
        `Operation ${operation} is not allowed`,
      );
    if (error.code === '23505')
      return new ValidationError(
        'DUPLICATE_RECORD',
        `A unique value already exists during ${operation}`,
      );
    if (error.code === '23503')
      return new ValidationError(
        'INVALID_REFERENCE',
        `A referenced record is invalid during ${operation}`,
      );
    if (error.code === '23514' || error.code === '22P02')
      return new ValidationError(
        'INVALID_PERSISTED_DATA',
        `Invalid data supplied during ${operation}`,
      );
    return new SupabasePersistenceError(
      error.code,
      operation,
      `Supabase operation ${operation} failed`,
    );
  }
}
