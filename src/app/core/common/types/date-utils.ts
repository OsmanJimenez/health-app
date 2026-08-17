import { ValidationError } from '../errors/validation.error';

/** Validates a local date string in YYYY-MM-DD format. Rejects impossible dates. */
export function validateLocalDate(value: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ValidationError('INVALID_LOCAL_DATE', `"${value}" is not a valid YYYY-MM-DD date`);
  }
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12) {
    throw new ValidationError('INVALID_LOCAL_DATE', `Month ${month} is out of range`);
  }
  if (day < 1) {
    throw new ValidationError('INVALID_LOCAL_DATE', `Day ${day} is out of range`);
  }

  // Use UTC to avoid timezone normalization
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    throw new ValidationError('INVALID_LOCAL_DATE', `"${value}" is not a real calendar date`);
  }
}

/** Validates an ISO 8601 UTC datetime string. */
export function validateIsoUtc(value: string): void {
  if (!value) {
    throw new ValidationError('INVALID_ISO_UTC', 'ISO UTC datetime must be a non-empty string');
  }
  const utcPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
  const ts = Date.parse(value);
  if (!utcPattern.test(value) || !Number.isFinite(ts)) {
    throw new ValidationError('INVALID_ISO_UTC', `"${value}" is not a valid ISO 8601 datetime`);
  }
}

/** Opaque type alias for a validated local date string. */
export type LocalDate = string & { readonly _brand: 'LocalDate' };

export function toLocalDate(value: string): LocalDate {
  validateLocalDate(value);
  return value as LocalDate;
}
