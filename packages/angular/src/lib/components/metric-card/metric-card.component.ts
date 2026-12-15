import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { type LucideIconInput } from '@lucide/angular';
import { NtumIconComponent } from '../icon/icon.component';

export type NtumMetricCardVariant = 'default' | 'inline';

/** A named key metric with an optional comparison note. */
@Component({
  selector: 'ntum-metric-card',
  standalone: true,
  imports: [NtumIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ntum-metric-card" [attr.aria-label]="label" [attr.data-variant]="variant">
      <span class="ntum-metric-label">
        @if (icon && variant !== 'inline') {
          <ntum-icon [icon]="icon" [style.color]="iconColor" />
        }
        {{ label }}
      </span>
      <strong class="ntum-metric-value">{{ value }}</strong>
      @if (change && variant !== 'inline') {
        <span
          class="ntum-metric-change"
          [class.ntum-metric-change--positive]="trend === 'up'"
          [class.ntum-metric-change--negative]="trend === 'down'"
          >{{ change }}</span
        >
      }
      @if (supportText && variant !== 'inline') {
        <span class="ntum-metric-support">{{ supportText }}</span>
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
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-2);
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
    .ntum-metric-support {
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-metric-card[data-variant='inline'] {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ntum-space-4);
      min-width: 0;
      padding: var(--ntum-space-3);
      background: var(--ntum-surface);
      box-shadow: none;
    }
    .ntum-metric-card[data-variant='inline'] .ntum-metric-value {
      flex: none;
      font-size: var(--ntum-font-size-small);
      font-weight: 600;
    }
  `,
})
export class NtumMetricCardComponent {
  @Input({ required: true }) public label!: string;
  @Input({ required: true }) public value!: string | number;
  @Input() public change = '';
  @Input() public trend: 'up' | 'down' | 'neutral' = 'neutral';
  @Input() public supportText = '';
  @Input() public icon: LucideIconInput | null = null;
  @Input() public iconColor = 'var(--ntum-muted)';
  @Input() public variant: NtumMetricCardVariant = 'default';
}
