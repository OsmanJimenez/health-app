import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-health-disclosure',
  imports: [IonIcon],
  templateUrl: './health-disclosure.component.html',
  styleUrl: './health-disclosure.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthDisclosureComponent {
  @Input({ required: true }) title = '';
  @Input() supportingText = '';
  @Input() icon = 'layers-outline';
  @Input() open = false;
}
