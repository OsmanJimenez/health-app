import { Injectable, inject } from '@angular/core';
import { AlertController } from '@ionic/angular/standalone';

export interface ConfirmationOptions {
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly cancelLabel?: string;
  readonly destructive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ConfirmationService {
  private readonly alertController = inject(AlertController);

  async confirm(options: ConfirmationOptions): Promise<boolean> {
    const alert = await this.alertController.create({
      header: options.title,
      message: options.description,
      buttons: [
        {
          text: options.cancelLabel ?? 'Cancelar',
          role: 'cancel',
        },
        {
          text: options.confirmLabel,
          role: options.destructive ? 'destructive' : 'confirm',
        },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm' || role === 'destructive';
  }
}
