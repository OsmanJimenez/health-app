import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-health-section-header',
  templateUrl: './health-section-header.component.html',
  styleUrl: './health-section-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthSectionHeaderComponent {
  @Input({ required: true }) title = '';
  @Input() eyebrow: string | null = null;
  @Input() description: string | null = null;
}
