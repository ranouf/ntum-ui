import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export interface NtumDataGridColumn {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right';
}

export type NtumDataGridRow = Readonly<
  Record<string, string | number | boolean | null | undefined>
>;

export interface NtumDataGridSort {
  key: string;
  direction: 'asc' | 'desc';
}

/** Sortable, selectable native table for in-memory data collections. */
@Component({
  selector: 'ntum-data-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-data-grid-scroll">
      <table class="ntum-data-grid">
        <caption>
          {{
            caption
          }}
        </caption>
        <thead>
          <tr>
            @if (selectable) {
              <th scope="col">Select</th>
            }
            @for (column of columns; track column.key) {
              <th
                scope="col"
                [class.ntum-data-grid-right]="column.align === 'right'"
                [attr.aria-sort]="
                  sort?.key === column.key
                    ? sort?.direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : null
                "
              >
                @if (column.sortable) {
                  <button
                    type="button"
                    [attr.aria-label]="'Sort by ' + column.header"
                    (click)="toggleSort(column.key)"
                  >
                    {{ column.header }}
                    @if (sort?.key === column.key) {
                      <span aria-hidden="true">{{ sort?.direction === 'asc' ? '↑' : '↓' }}</span>
                    }
                  </button>
                } @else {
                  {{ column.header }}
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of sortedRows; track row[rowKey]) {
            <tr>
              @if (selectable) {
                <td>
                  <input
                    type="checkbox"
                    [checked]="isSelected(row)"
                    [attr.aria-label]="'Select ' + rowLabel(row)"
                    (change)="toggleSelection(row)"
                  />
                </td>
              }
              @for (column of columns; track column.key; let first = $first) {
                @if (first) {
                  <th scope="row" [class.ntum-data-grid-right]="column.align === 'right'">
                    {{ row[column.key] }}
                  </th>
                } @else {
                  <td [class.ntum-data-grid-right]="column.align === 'right'">
                    {{ row[column.key] }}
                  </td>
                }
              }
            </tr>
          } @empty {
            <tr>
              <td
                class="ntum-data-grid-empty"
                [attr.colspan]="columns.length + (selectable ? 1 : 0) || 1"
              >
                {{ emptyMessage }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .ntum-data-grid-scroll {
      max-width: 100%;
      overflow-x: auto;
    }
    .ntum-data-grid {
      width: 100%;
      border-collapse: collapse;
      color: var(--ntum-foreground);
      font: inherit;
      text-align: left;
    }
    .ntum-data-grid caption {
      padding: var(--ntum-space-3) 0;
      font-weight: 600;
      text-align: left;
    }
    .ntum-data-grid th,
    .ntum-data-grid td {
      padding: var(--ntum-space-3);
      border-bottom: 1px solid var(--ntum-border);
      white-space: nowrap;
    }
    .ntum-data-grid thead {
      background: var(--ntum-surface);
    }
    .ntum-data-grid-right {
      text-align: right;
    }
    .ntum-data-grid th button {
      padding: var(--ntum-space-1);
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .ntum-data-grid th button:focus-visible,
    .ntum-data-grid input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-data-grid-empty {
      color: var(--ntum-muted);
      text-align: center;
    }
  `,
})
export class NtumDataGridComponent {
  @Input({ required: true }) public caption!: string;
  @Input({ required: true }) public rowKey!: string;
  @Input() public columns: readonly NtumDataGridColumn[] = [];
  @Input() public rows: readonly NtumDataGridRow[] = [];
  @Input() public selectable = true;
  @Input() public selectedKeys: readonly (string | number)[] = [];
  @Input() public sort: NtumDataGridSort | null = null;
  @Input() public emptyMessage = 'No results';
  @Output() public readonly sortChange = new EventEmitter<NtumDataGridSort>();
  @Output() public readonly selectedKeysChange = new EventEmitter<readonly (string | number)[]>();

  protected get sortedRows(): readonly NtumDataGridRow[] {
    if (!this.sort) return this.rows;
    const { key, direction } = this.sort;
    const multiplier = direction === 'asc' ? 1 : -1;
    return [...this.rows].sort((left, right) => {
      const a = left[key];
      const b = right[key];
      if (a == null) return b == null ? 0 : 1;
      if (b == null) return -1;
      if (typeof a === 'number' && typeof b === 'number') return (a - b) * multiplier;
      return (
        String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }) *
        multiplier
      );
    });
  }
  protected toggleSort(key: string): void {
    this.sort = {
      key,
      direction: this.sort?.key === key && this.sort.direction === 'asc' ? 'desc' : 'asc',
    };
    this.sortChange.emit(this.sort);
  }
  protected isSelected(row: NtumDataGridRow): boolean {
    const key = row[this.rowKey];
    return typeof key === 'string' || typeof key === 'number'
      ? this.selectedKeys.includes(key)
      : false;
  }
  protected rowLabel(row: NtumDataGridRow): string {
    return String(row[this.columns[0]?.key ?? this.rowKey] ?? row[this.rowKey] ?? 'row');
  }
  protected toggleSelection(row: NtumDataGridRow): void {
    const key = row[this.rowKey];
    if (typeof key !== 'string' && typeof key !== 'number') return;
    this.selectedKeys = this.isSelected(row)
      ? this.selectedKeys.filter((selected) => selected !== key)
      : [...this.selectedKeys, key];
    this.selectedKeysChange.emit(this.selectedKeys);
  }
}
