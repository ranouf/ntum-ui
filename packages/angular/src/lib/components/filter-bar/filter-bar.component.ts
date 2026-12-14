import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';

/** Named search landmark for projected filter controls and a clear action. */
@Component({
  selector: 'ntum-filter-bar',
  standalone: true,
  imports: [NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-filter-bar" role="search" [attr.aria-label]="label">
      <div class="ntum-filter-bar-fields">
        <ng-content select="[filterBarMain]" />
        <ng-content />
      </div>
      <div class="ntum-filter-bar-actions">
        <ng-content select="[filterBarActions]" />
        @if (showClear) {
          <ntum-button [variant]="buttonVariants.Outline" (click)="cleared.emit()"
            >Clear filters</ntum-button
          >
        }
      </div>
    </div>
  `,
  styles: `
    .ntum-filter-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ntum-space-3);
      padding: var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-filter-bar-fields {
      display: flex;
      flex: 1 1 20rem;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ntum-space-3);
      min-width: 0;
    }
    .ntum-filter-bar-actions {
      display: flex;
      flex: 0 1 auto;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--ntum-space-3);
      min-width: 0;
    }
    @media (max-width: 40rem) {
      .ntum-filter-bar-fields,
      .ntum-filter-bar-actions {
        width: 100%;
      }
      .ntum-filter-bar-actions {
        justify-content: flex-start;
      }
    }
  `,
})
export class NtumFilterBarComponent {
  @Input() public label = 'Filters';
  @Input() public showClear = true;
  @Output() public readonly cleared = new EventEmitter<void>();
  protected readonly buttonVariants = NtumButtonVariant;
}
