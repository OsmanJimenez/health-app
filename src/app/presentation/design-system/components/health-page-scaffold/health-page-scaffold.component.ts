import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type PageScaffoldDensity = 'comfortable' | 'compact';

@Component({
  selector: 'app-health-page-scaffold',
  templateUrl: './health-page-scaffold.component.html',
  styleUrl: './health-page-scaffold.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthPageScaffoldComponent {
  @Input() density: PageScaffoldDensity = 'comfortable';
}
