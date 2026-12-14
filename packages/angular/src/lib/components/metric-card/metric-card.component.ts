import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A named key metric with an optional comparison note. */
@Component({
  selector: 'ntum-metric-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ntum-metric-card" [attr.aria-label]="label">
      <span class="ntum-metric-label">{{ label }}</span>
      <strong class="ntum-metric-value">{{ value }}</strong>
      @if (change) {
        <span
          class="ntum-metric-change"
          [class.ntum-metric-change--positive]="trend === 'up'"
          [class.ntum-metric-change--negative]="trend === 'down'"
          >{{ change }}</span
        >
      }
    </section>
  `,
  styles: `
    .ntum-metric-card {
      display: grid;
      gap: var(--ntum-space-1);
      min-width: 10rem;
      padding: var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      box-shadow: var(--ntum-shadow);
    }
    .ntum-metric-label {
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-metric-value {
      font-size: clamp(1.5rem, 3vw, 2rem);
      line-height: 1.2;
    }
    .ntum-metric-change {
      font-size: var(--ntum-font-size-small);
    }
    .ntum-metric-change--positive {
      color: var(--ntum-success);
    }
    .ntum-metric-change--negative {
      color: var(--ntum-danger);
    }
  `,
})
export class NtumMetricCardComponent {
  @Input({ required: true }) public label!: string;
  @Input({ required: true }) public value!: string | number;
  @Input() public change = '';
  @Input() public trend: 'up' | 'down' | 'neutral' = 'neutral';
}
