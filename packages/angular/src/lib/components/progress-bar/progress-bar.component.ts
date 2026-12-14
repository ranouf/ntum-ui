import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Determinate progress with a required accessible name. */
@Component({
  selector: 'ntum-progress-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ntum-progress"
      role="progressbar"
      [attr.aria-label]="label"
      [attr.aria-valuenow]="boundedValue"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span class="ntum-progress-fill" [style.width.%]="boundedValue"></span>
    </div>
  `,
  styles: `
    .ntum-progress {
      display: block;
      width: 100%;
      height: 0.625rem;
      overflow: hidden;
      border-radius: 999px;
      background: var(--ntum-border);
    }
    .ntum-progress-fill {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: var(--ntum-primary);
      transition: width var(--ntum-transition);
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

  protected get boundedValue(): number {
    return Number.isFinite(this.value) ? Math.min(100, Math.max(0, this.value)) : 0;
  }
}
