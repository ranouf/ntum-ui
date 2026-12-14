import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export interface NtumTableColumn {
  key: string;
  header: string;
  align?: 'left' | 'right';
}

export type NtumTableRow = Readonly<Record<string, string | number | boolean | null | undefined>>;

/** Semantic read-only table with explicit columns and an accessible caption. */
@Component({
  selector: 'ntum-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-table-scroll">
      <table class="ntum-table">
        <caption>
          {{
            caption
          }}
        </caption>
        <thead>
          <tr>
            @for (column of columns; track column.key) {
              <th scope="col" [class.ntum-table-right]="column.align === 'right'">
                {{ column.header }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track $index) {
            <tr>
              @for (column of columns; track column.key; let first = $first) {
                @if (first) {
                  <th scope="row" [class.ntum-table-right]="column.align === 'right'">
                    {{ row[column.key] }}
                  </th>
                } @else {
                  <td [class.ntum-table-right]="column.align === 'right'">{{ row[column.key] }}</td>
                }
              }
            </tr>
          } @empty {
            <tr>
              <td class="ntum-table-empty" [attr.colspan]="columns.length || 1">
                {{ emptyMessage }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .ntum-table-scroll {
      max-width: 100%;
      overflow-x: auto;
    }
    .ntum-table {
      width: 100%;
      border-collapse: collapse;
      color: var(--ntum-foreground);
      font: inherit;
      text-align: left;
    }
    .ntum-table caption {
      padding: var(--ntum-space-3) 0;
      font-weight: 600;
      text-align: left;
    }
    .ntum-table th,
    .ntum-table td {
      padding: var(--ntum-space-3);
      border-bottom: 1px solid var(--ntum-border);
      white-space: nowrap;
    }
    .ntum-table thead {
      background: var(--ntum-surface);
    }
    .ntum-table-right {
      text-align: right;
    }
    .ntum-table-empty {
      color: var(--ntum-muted);
      text-align: center;
    }
  `,
})
export class NtumTableComponent {
  @Input({ required: true }) public caption!: string;
  @Input() public columns: readonly NtumTableColumn[] = [];
  @Input() public rows: readonly NtumTableRow[] = [];
  @Input() public emptyMessage = 'No results';
}
