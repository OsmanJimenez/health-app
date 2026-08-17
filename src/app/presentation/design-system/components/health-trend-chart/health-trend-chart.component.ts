import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface HealthTrendPoint {
  readonly label: string;
  readonly accessibleLabel: string;
  readonly value?: number;
  readonly target?: number;
}

@Component({
  selector: 'app-health-trend-chart',
  templateUrl: './health-trend-chart.component.html',
  styleUrl: './health-trend-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthTrendChartComponent {
  readonly points = input.required<readonly HealthTrendPoint[]>();
  readonly label = input.required<string>();
  readonly unit = input('');
  readonly width = computed(() =>
    this.points().length <= 31 ? 360 : Math.max(360, this.points().length * 14 + 56),
  );
  readonly geometry = computed(() => {
    const points = this.points();
    const values = points.reduce<number[]>((all, point) => {
      all.push(point.value ?? 0, point.target ?? 0);
      return all;
    }, []);
    const ceiling = Math.max(...values, 1);
    const step = (this.width() - 58) / Math.max(points.length, 1);
    const barWidth = Math.max(5, Math.min(20, step * 0.58));
    const targets = points
      .map((point) => point.target)
      .filter((value): value is number => value !== undefined);
    const target = targets.length
      ? targets.reduce((total, value) => total + value, 0) / targets.length
      : undefined;
    return {
      ceiling,
      step,
      barWidth,
      target,
      targetY: target === undefined ? null : 166 - (target / ceiling) * 126,
    };
  });
  readonly bars = computed(() => {
    const geometry = this.geometry();
    const count = this.points().length;
    const labelEvery = count <= 10 ? 1 : count <= 31 ? 5 : 14;
    return this.points().map((point, index) => ({
      ...point,
      x: 36 + index * geometry.step + (geometry.step - geometry.barWidth) / 2,
      centerX: 36 + index * geometry.step + geometry.step / 2,
      y: 166 - ((point.value ?? 0) / geometry.ceiling) * 126,
      height: point.value === undefined ? 4 : Math.max(6, (point.value / geometry.ceiling) * 126),
      showLabel: index % labelEvery === 0 || index === count - 1,
    }));
  });
}
