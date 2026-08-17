import { DomainError } from '../../common/errors/domain.error';

export class CustomProductNotFoundError extends DomainError {
  constructor() {
    super('CUSTOM_PRODUCT_NOT_FOUND', 'Custom product was not found');
  }
}
export class CustomProductAccessDeniedError extends DomainError {
  constructor() {
    super('CUSTOM_PRODUCT_ACCESS_DENIED', 'Custom product cannot be accessed');
  }
}
export class InvalidCustomProductNameError extends DomainError {
  constructor() {
    super('INVALID_CUSTOM_PRODUCT_NAME', 'Custom product name is invalid');
  }
}
export class InvalidCustomBrandError extends DomainError {
  constructor() {
    super('INVALID_CUSTOM_BRAND', 'Custom product brand is invalid');
  }
}
export class InvalidBarcodeError extends DomainError {
  constructor() {
    super('INVALID_BARCODE', 'Barcode is invalid');
  }
}
export class DuplicateBarcodeError extends DomainError {
  constructor() {
    super('DUPLICATE_BARCODE', 'Barcode is already used by an active product');
  }
}
export class InvalidNutritionProfileError extends DomainError {
  constructor() {
    super('INVALID_NUTRITION_PROFILE', 'Nutrition profile is invalid');
  }
}
export class InvalidServingError extends DomainError {
  constructor() {
    super('INVALID_SERVING', 'Serving is invalid');
  }
}
export class DuplicateServingLabelError extends DomainError {
  constructor() {
    super('DUPLICATE_SERVING_LABEL', 'Serving labels must be unique');
  }
}
export class CustomProductInactiveError extends DomainError {
  constructor() {
    super('CUSTOM_PRODUCT_INACTIVE', 'Custom product is inactive');
  }
}
export class UnsupportedImageTypeError extends DomainError {
  constructor() {
    super('UNSUPPORTED_IMAGE_TYPE', 'Image type is unsupported');
  }
}
export class ImageTooLargeError extends DomainError {
  constructor() {
    super('IMAGE_TOO_LARGE', 'Image exceeds the allowed size');
  }
}
export class ProductImageUploadError extends DomainError {
  constructor() {
    super('PRODUCT_IMAGE_UPLOAD_FAILED', 'Product image could not be uploaded');
  }
}
