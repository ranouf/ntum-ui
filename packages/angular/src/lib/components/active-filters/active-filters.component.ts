import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export interface NtumActiveFilter {
  key: string;
  label: string;
  value: string;
}

/** List of removable active filters with named native buttons. */
@Component({
  selector: 'ntum-active-filters',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ntum-active-filters" [attr.aria-label]="label">
      @if (filters.length) {
        <ul>
          @for (filter of filters; track filter.key) {
            <li>
              <span>{{ filter.label }}: {{ filter.value }}</span>
              <button
                type="button"
                [attr.aria-label]="'Remove ' + filter.label + ' filter'"
                (click)="removed.emit(filter.key)"
              >
                ×
              </button>
            </li>
          }
        </ul>
        <button class="ntum-active-filters-clear" type="button" (click)="cleared.emit()">
          Clear all filters
        </button>
      } @else {
        <p>No active filters</p>
      }
    </section>
  `,
  styles: `
    .ntum-active-filters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ntum-space-3);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-active-filters ul {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ntum-space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .ntum-active-filters li {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-2);
      padding: var(--ntum-space-1) var(--ntum-space-2);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
    }
    .ntum-active-filters button {
      border: 0;
      background: transparent;
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-active-filters button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-active-filters-clear {
      text-decoration: underline;
    }
    .ntum-active-filters p {
      margin: 0;
      color: var(--ntum-muted);
    }
  `,
})
export class NtumActiveFiltersComponent {
  @Input() public label = 'Active filters';
  @Input() public filters: readonly NtumActiveFilter[] = [];
  @Output() public readonly removed = new EventEmitter<string>();
  @Output() public readonly cleared = new EventEmitter<void>();
}
