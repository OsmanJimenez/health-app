import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-health-action-tile',
  templateUrl: './health-action-tile.component.html',
  styleUrls: ['./health-action-tile.component.scss'],
  imports: [RouterLink, IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthActionTileComponent {
  @Input({ required: true }) title = '';
  @Input({ required: true }) icon = '';
  @Input({ required: true }) route: string | readonly unknown[] = '';
  @Input() supportingText: string | null = null;
  @Input() layout: 'horizontal' | 'compact' = 'horizontal';
}
