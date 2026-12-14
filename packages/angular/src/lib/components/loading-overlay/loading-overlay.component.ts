import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Temporarily blocks a content region and announces its loading state. */
@Component({
  selector: 'ntum-loading-overlay',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-loading-region" [attr.aria-busy]="loading">
      <div class="ntum-loading-content" [attr.inert]="loading ? '' : null"><ng-content /></div>
      @if (loading) {
        <div class="ntum-loading-cover" role="status" [attr.aria-label]="label">
          <span class="ntum-loading-ring" aria-hidden="true"></span>
        </div>
      }
    </div>
  `,
  styles: `
    .ntum-loading-region {
      position: relative;
      min-height: 2.5rem;
    }
    .ntum-loading-content[inert] {
      opacity: 0.45;
    }
    .ntum-loading-cover {
      position: absolute;
      z-index: var(--ntum-z-overlay);
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--ntum-radius);
      background: color-mix(in srgb, var(--ntum-background) 75%, transparent);
      color: var(--ntum-primary);
    }
    .ntum-loading-ring {
      display: block;
      width: 1.5rem;
      height: 1.5rem;
      border: 0.2rem solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: ntum-loading-spin 0.8s linear infinite;
    }
    @keyframes ntum-loading-spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ntum-loading-ring {
        animation: none;
        border-right-color: currentColor;
        border-style: dotted;
      }
    }
  `,
})
export class NtumLoadingOverlayComponent {
  @Input() public loading = false;
  @Input() public label = 'Loading';
}
