import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonLabel, IonSegment, IonSegmentButton } from '@ionic/angular/standalone';

export interface HealthRouteTab {
  value: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-health-route-tabs',
  imports: [RouterLink, IonLabel, IonSegment, IonSegmentButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './health-route-tabs.component.html',
  styleUrl: './health-route-tabs.component.scss',
})
export class HealthRouteTabsComponent {
  readonly tabs = input.required<readonly HealthRouteTab[]>();
  readonly active = input.required<string>();
  readonly ariaLabel = input('Secciones');
}
