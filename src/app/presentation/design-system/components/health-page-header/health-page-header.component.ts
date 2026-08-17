import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-health-page-header',
  templateUrl: './health-page-header.component.html',
  styleUrl: './health-page-header.component.scss',
  imports: [IonBackButton, IonButtons, IonHeader, IonTitle, IonToolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthPageHeaderComponent {
  @Input({ required: true }) title = '';
  @Input({ required: true }) defaultHref = '/app';
  @Input() backLabel = 'Volver';
}
