import { booleanAttribute, ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A labelled, reduced-motion aware loading indicator. */
@Component({
  selector: 'ntum-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ntum-spinner"
      [attr.role]="decorative ? null : 'status'"
      [attr.aria-label]="decorative ? null : label"
      [attr.aria-hidden]="decorative ? 'true' : null"
    >
      <span
        class="ntum-spinner-ring"
        [class.ntum-spinner-ring--small]="size === 'small'"
        aria-hidden="true"
      ></span>
    </span>
  `,
  styles: `
    .ntum-spinner {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--ntum-primary);
      vertical-align: middle;
    }
    .ntum-spinner-ring {
      display: block;
      width: 1.5rem;
      height: 1.5rem;
      border: 0.2rem solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: ntum-spin 0.8s linear infinite;
    }
    .ntum-spinner-ring--small {
      width: 1rem;
      height: 1rem;
      border-width: 0.15rem;
    }
    @keyframes ntum-spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ntum-spinner-ring {
        animation: none;
        border-right-color: currentColor;
        border-style: dotted;
      }
    }
  `,
})
export class NtumSpinnerComponent {
  @Input() public label = 'Loading';
  @Input() public size: 'small' | 'medium' = 'medium';
  @Input({ transform: booleanAttribute }) public decorative = false;
}
