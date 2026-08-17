import { Injectable, signal } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class ProductSearchInvalidationService {
  private readonly value = signal(0);
  readonly revision = this.value.asReadonly();
  invalidate(): void {
    this.value.update((value) => value + 1);
  }
}
