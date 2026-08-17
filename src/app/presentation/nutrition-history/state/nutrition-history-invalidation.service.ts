import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NutritionHistoryInvalidationService {
  private readonly revisionState = signal(0);
  readonly revision = this.revisionState.asReadonly();
  invalidate(): void {
    this.revisionState.update((value) => value + 1);
  }
}
