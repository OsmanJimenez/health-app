import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-health-subpage-header',
  imports: [RouterLink, IonButton, IonIcon],
  templateUrl: './health-subpage-header.component.html',
  styleUrl: './health-subpage-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthSubpageHeaderComponent {
  @Input({ required: true }) title = '';
  @Input({ required: true }) backHref = '/app';
  @Input() backLabel = 'Volver';
  @Input() eyebrow: string | null = null;
  @Input() subtitle: string | null = null;
}
