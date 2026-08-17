import { CanDeactivateFn } from '@angular/router';

interface DirtyFormPage {
  canLeave(): boolean | Promise<boolean>;
}
export const customProductFormGuard: CanDeactivateFn<DirtyFormPage> = (component) =>
  component.canLeave();
