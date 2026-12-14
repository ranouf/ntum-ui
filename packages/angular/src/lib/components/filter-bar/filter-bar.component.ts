import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/** Named search landmark for projected filter controls and a clear action. */
@Component({
  selector: 'ntum-filter-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-filter-bar" role="search" [attr.aria-label]="label">
      <div class="ntum-filter-bar-fields"><ng-content /></div>
      @if (showClear) {
        <button type="button" (click)="cleared.emit()">Clear filters</button>
      }
    </div>
  `,
  styles: `
    .ntum-filter-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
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
      flex: 1 1 auto;
      flex-wrap: wrap;
      align-items: end;
      gap: var(--ntum-space-3);
      min-width: 0;
    }
    .ntum-filter-bar button {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-filter-bar button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumFilterBarComponent {
  @Input() public label = 'Filters';
  @Input() public showClear = true;
  @Output() public readonly cleared = new EventEmitter<void>();
}
