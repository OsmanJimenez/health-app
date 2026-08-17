import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-health-hero-header',
  templateUrl: './health-hero-header.component.html',
  styleUrl: './health-hero-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthHeroHeaderComponent {
  @Input() eyebrow: string | null = null;
  @Input({ required: true }) title = '';
  @Input() subtitle: string | null = null;
}
