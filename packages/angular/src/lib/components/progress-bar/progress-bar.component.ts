import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type NtumProgressBarVariant = 'min' | 'max';

/** Determinate progress with a required accessible name and reference-style totals. */
@Component({
  selector: 'ntum-progress-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-progress-layout" [class.ntum-progress-layout--max]="variant === 'max'">
      <div
        class="ntum-progress"
        [class.ntum-progress--warning]="tone === 'warning'"
        [class.ntum-progress--danger]="tone === 'danger'"
        role="progressbar"
        [attr.aria-label]="label"
        [attr.aria-valuenow]="boundedValue"
        aria-valuemin="0"
        [attr.aria-valuemax]="safeMax"
      >
        <span class="ntum-progress-fill" [style.width.%]="percentage"></span>
      </div>
      <div class="ntum-progress-values" aria-hidden="true">
        <span>{{ value }} / {{ max }}</span
        ><span>{{ roundedPercentage }}%</span>
      </div>
    </div>
  `,
  styles: `
    .ntum-progress-layout {
      display: grid;
      gap: var(--ntum-space-1);
      width: min(100%, 10.25rem);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-progress-layout--max {
      width: 100%;
    }
    .ntum-progress {
      display: block;
      width: 100%;
      height: 0.625rem;
      overflow: hidden;
      border-radius: 999px;
      background: color-mix(in srgb, var(--ntum-success) 24%, var(--ntum-surface));
    }
    .ntum-progress-fill {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: var(--ntum-success);
      transition: width var(--ntum-transition);
    }
    .ntum-progress--warning {
      background: color-mix(in srgb, var(--ntum-warning) 24%, var(--ntum-surface));
    }
    .ntum-progress--warning .ntum-progress-fill {
      background: var(--ntum-warning);
    }
    .ntum-progress--danger {
      background: color-mix(in srgb, var(--ntum-danger) 24%, var(--ntum-surface));
    }
    .ntum-progress--danger .ntum-progress-fill {
      background: var(--ntum-danger);
    }
    .ntum-progress-values {
      display: flex;
      justify-content: space-between;
      gap: var(--ntum-space-2);
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
      white-space: nowrap;
    }
    @media (prefers-reduced-motion: reduce) {
      .ntum-progress-fill {
        transition: none;
      }
    }
  `,
})
export class NtumProgressBarComponent {
  @Input({ required: true }) public label!: string;
  @Input() public value = 0;
  @Input() public max = 100;
  @Input() public variant: NtumProgressBarVariant = 'min';

  protected get boundedValue(): number {
    return Number.isFinite(this.value) ? Math.min(this.safeMax, Math.max(0, this.value)) : 0;
  }

  protected get safeMax(): number {
    return Number.isFinite(this.max) && this.max > 0 ? this.max : 100;
  }

  protected get percentage(): number {
    return (this.boundedValue / this.safeMax) * 100;
  }

  protected get roundedPercentage(): number {
    return Math.round(this.percentage);
  }

  protected get tone(): 'success' | 'warning' | 'danger' {
    if (this.percentage < 50) return 'danger';
    if (this.percentage < 75) return 'warning';
    return 'success';
  }
}
