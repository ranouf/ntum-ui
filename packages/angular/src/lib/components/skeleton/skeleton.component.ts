import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Accessible loading placeholder with reduced-motion support. */
@Component({
  selector: 'ntum-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ntum-skeleton-status" role="status" [attr.aria-label]="label">
      <span
        class="ntum-skeleton-shape"
        [class.ntum-skeleton-shape--circle]="shape === 'circle'"
        [style.width]="width"
        [style.height]="height"
        aria-hidden="true"
      ></span>
    </span>
  `,
  styles: `
    .ntum-skeleton-status {
      display: inline-block;
      max-width: 100%;
    }
    .ntum-skeleton-shape {
      display: block;
      max-width: 100%;
      border-radius: var(--ntum-radius);
      background: var(--ntum-border);
      animation: ntum-skeleton-pulse 1.5s ease-in-out infinite;
    }
    .ntum-skeleton-shape--circle {
      border-radius: 50%;
    }
    @keyframes ntum-skeleton-pulse {
      50% {
        opacity: 0.5;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ntum-skeleton-shape {
        animation: none;
      }
    }
  `,
})
export class NtumSkeletonComponent {
  @Input() public label = 'Loading';
  @Input() public width = '8rem';
  @Input() public height = '1rem';
  @Input() public shape: 'rectangle' | 'circle' = 'rectangle';
}
