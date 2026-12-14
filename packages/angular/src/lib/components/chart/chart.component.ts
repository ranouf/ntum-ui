import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export interface NtumChartPoint {
  label: string;
  value: number;
}

/** Accessible horizontal bar chart with visible numeric values. */
@Component({
  selector: 'ntum-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="ntum-chart">
      <figcaption>{{ label }}</figcaption>
      @if (points.length) {
        <ul>
          @for (point of points; track point.label) {
            <li>
              <span class="ntum-chart-label">{{ point.label }}</span>
              <span class="ntum-chart-track" aria-hidden="true"
                ><span class="ntum-chart-bar" [style.width.%]="width(point.value)"></span
              ></span>
              <strong class="ntum-chart-value">{{ display(point.value) }}</strong>
            </li>
          }
        </ul>
      } @else {
        <p>No data</p>
      }
    </figure>
  `,
  styles: `
    .ntum-chart {
      display: grid;
      gap: var(--ntum-space-3);
      min-width: 0;
      margin: 0;
      padding: var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
    }
    .ntum-chart figcaption {
      font-weight: 700;
    }
    .ntum-chart ul {
      display: grid;
      gap: var(--ntum-space-3);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .ntum-chart li {
      display: grid;
      grid-template-columns: minmax(5rem, 8rem) minmax(4rem, 1fr) auto;
      align-items: center;
      gap: var(--ntum-space-2);
    }
    .ntum-chart-label {
      overflow-wrap: anywhere;
    }
    .ntum-chart-track {
      display: block;
      height: 0.75rem;
      overflow: hidden;
      border-radius: 999px;
      background: var(--ntum-surface);
    }
    .ntum-chart-bar {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: var(--ntum-primary);
    }
    .ntum-chart-value {
      font-variant-numeric: tabular-nums;
    }
    .ntum-chart p {
      margin: 0;
      color: var(--ntum-muted);
    }
  `,
})
export class NtumChartComponent {
  @Input({ required: true }) public label!: string;
  @Input() public points: readonly NtumChartPoint[] = [];
  @Input() public locale = 'en-CA';

  protected get maximum(): number {
    return Math.max(1, ...this.points.map((point) => this.bounded(point.value)));
  }
  protected width(value: number): number {
    return (this.bounded(value) / this.maximum) * 100;
  }
  protected display(value: number): string {
    return new Intl.NumberFormat(this.locale).format(this.bounded(value));
  }
  private bounded(value: number): number {
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  }
}
