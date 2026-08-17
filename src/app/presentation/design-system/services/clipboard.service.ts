import { Injectable } from '@angular/core';
import { Clipboard } from '@capacitor/clipboard';

@Injectable({ providedIn: 'root' })
export class ClipboardService {
  async copy(text: string): Promise<boolean> {
    if (!text.trim()) return false;
    try {
      await Clipboard.write({ string: text });
      return true;
    } catch {
      return this.copyWithBrowser(text);
    }
  }

  private async copyWithBrowser(text: string): Promise<boolean> {
    try {
      if (globalThis.navigator?.clipboard?.writeText) {
        await globalThis.navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Some browsers expose the API but reject it outside a secure context.
    }
    try {
      const element = document.createElement('textarea');
      element.value = text;
      element.setAttribute('readonly', '');
      element.style.position = 'fixed';
      element.style.opacity = '0';
      document.body.appendChild(element);
      element.select();
      const copied = document.execCommand('copy');
      element.remove();
      return copied;
    } catch {
      return false;
    }
  }
}
