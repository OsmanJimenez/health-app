import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular/standalone';

import { ClipboardService } from '../../services/clipboard.service';

@Component({
  selector: 'app-health-share-button',
  templateUrl: './health-share-button.component.html',
  styleUrl: './health-share-button.component.scss',
  imports: [IonButton, IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthShareButtonComponent {
  private readonly clipboard = inject(ClipboardService);
  @Input({ required: true }) text = '';
  @Input() label = 'Copiar para compartir';
  readonly status = signal<'idle' | 'copied' | 'error'>('idle');

  async copy(event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    this.status.set((await this.clipboard.copy(this.text)) ? 'copied' : 'error');
    window.setTimeout(() => this.status.set('idle'), 2200);
  }
}
