import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NtumSpinnerComponent } from '../spinner/spinner.component';

/** Temporarily blocks a content region and announces its loading state. */
@Component({
  selector: 'ntum-loading-overlay',
  standalone: true,
  imports: [NtumSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-loading-region" [attr.aria-busy]="loading">
      <div class="ntum-loading-content" [attr.inert]="loading ? '' : null"><ng-content /></div>
      @if (loading) {
        <div class="ntum-loading-cover" role="status" [attr.aria-label]="label">
          <ntum-spinner [decorative]="true" />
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
  `,
})
export class NtumLoadingOverlayComponent {
  @Input() public loading = false;
  @Input() public label = 'Loading';
}
