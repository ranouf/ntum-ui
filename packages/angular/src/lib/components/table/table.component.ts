import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ContentChildren,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
} from '@angular/core';
import {
  NtumTableActionCellDirective,
  NtumTableActionHeaderDirective,
  NtumTableCellDirective,
  NtumTableHeaderDirective,
  NtumTableRowDetailDirective,
} from './table.directives';

export interface NtumTableColumn {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  sortable?: boolean;
}

export type NtumTableRow = Readonly<Record<string, string | number | boolean | null | undefined>>;
export type NtumTableVariant = 'flow' | 'header-fix' | 'skeleton' | 'timesheet';
export type NtumTableSortDirection = 'asc' | 'desc';
export interface NtumTableSortChange {
  field: string;
  direction: NtumTableSortDirection;
}
export interface NtumTableSelectionChange {
  selectedIds: readonly (string | number)[];
}

/** A native data table that also accepts projected header, cell, action and detail templates. */
@Component({
  selector: 'ntum-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-table-scroll" [attr.data-variant]="variant">
      <table class="ntum-table" [attr.aria-busy]="variant === 'skeleton' ? 'true' : null">
        <caption>
          {{
            caption
          }}
        </caption>
        <colgroup>
          @if (selectable) {
            <col class="ntum-table-selection-column" />
          }
          @for (field of displayedFields; track field) {
            <col [style.width]="columnWidth(field)" />
          }
        </colgroup>
        <thead>
          <tr>
            @if (selectable) {
              <th scope="col" class="ntum-table-select">
                <input
                  type="checkbox"
                  aria-label="Select all rows"
                  [checked]="allSelected"
                  [indeterminate]="partiallySelected"
                  [disabled]="sourceRows.length === 0 || variant === 'skeleton'"
                  (change)="selectAll($event)"
                />
              </th>
            }
            @for (field of displayedFields; track field) {
              <th
                scope="col"
                [class.ntum-table-right]="columnAlign(field) === 'right'"
                [class.ntum-table-center]="columnAlign(field) === 'center'"
                [attr.aria-sort]="
                  (sortField ?? defaultSortField) === field
                    ? (sortField ? sortDirection : defaultSortDirection) === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : null
                "
                [attr.draggable]="draggable && field !== actionsField ? 'true' : null"
                [attr.tabindex]="draggable && field !== actionsField ? 0 : null"
                (dragstart)="startColumnDrag($event, field)"
                (dragover)="overColumn($event, field)"
                (drop)="dropColumn($event, field)"
                (dragend)="draggedColumn = null"
                (keydown.alt.arrowleft)="moveColumnByKey($event, field, -1)"
                (keydown.alt.arrowright)="moveColumnByKey($event, field, 1)"
              >
                @if (sortable && field !== actionsField && columnSortable(field)) {
                  <button type="button" class="ntum-table-sort" (click)="toggleSort(field)">
                    @if (headerTemplate(field); as header) {
                      <ng-container [ngTemplateOutlet]="header.template" />
                    } @else {
                      {{ columnLabel(field) }}
                    }
                    <span aria-hidden="true">{{
                      (sortField ?? defaultSortField) === field
                        ? (sortField ? sortDirection : defaultSortDirection) === 'asc'
                          ? '↑'
                          : '↓'
                        : '↕'
                    }}</span>
                  </button>
                } @else if (headerTemplate(field); as header) {
                  <ng-container [ngTemplateOutlet]="header.template" />
                } @else if (field === actionsField && actionHeader) {
                  <ng-container [ngTemplateOutlet]="actionHeader.template" />
                } @else {
                  {{ columnLabel(field) }}
                }
                @if (resizable && field !== actionsField) {
                  <span
                    class="ntum-table-resize"
                    role="separator"
                    tabindex="0"
                    [attr.aria-label]="'Resize ' + columnLabel(field) + ' column'"
                    aria-orientation="vertical"
                    (pointerdown)="startResize($event, field)"
                    (keydown.arrowleft)="resizeByKey($event, field, -16)"
                    (keydown.arrowright)="resizeByKey($event, field, 16)"
                  ></span>
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @if (variant === 'skeleton') {
            @for (item of skeletonRows; track item) {
              <tr aria-hidden="true">
                @if (selectable) {
                  <td><span class="ntum-table-placeholder ntum-table-placeholder-short"></span></td>
                }
                @for (field of displayedFields; track field) {
                  <td><span class="ntum-table-placeholder"></span></td>
                }
              </tr>
            }
          } @else {
            @for (row of visibleRows; track trackRow(row, $index)) {
              <tr
                [attr.draggable]="rowDraggable ? 'true' : null"
                [attr.tabindex]="rowDraggable ? 0 : null"
                (dragstart)="startRowDrag($event, row)"
                (dragover)="overRow($event)"
                (drop)="dropRow($event, row)"
                (dragend)="draggedRow = null"
                (keydown.alt.arrowup)="moveRowByKey($event, row, -1)"
                (keydown.alt.arrowdown)="moveRowByKey($event, row, 1)"
                (click)="onRowClick(row, $event)"
              >
                @if (selectable) {
                  <td class="ntum-table-select">
                    <input
                      type="checkbox"
                      [attr.aria-label]="'Select ' + rowLabel(row)"
                      [checked]="isSelected(row)"
                      (change)="selectRow(row, $event)"
                    />
                  </td>
                }
                @for (field of displayedFields; track field; let first = $first) {
                  @if (first && !selectable && field !== actionsField) {
                    <th scope="row" [class.ntum-table-right]="columnAlign(field) === 'right'">
                      <ng-container
                        [ngTemplateOutlet]="cellContent"
                        [ngTemplateOutletContext]="{ $implicit: row, field: field }"
                      />
                    </th>
                  } @else {
                    <td
                      [class.ntum-table-right]="columnAlign(field) === 'right'"
                      [class.ntum-table-center]="columnAlign(field) === 'center'"
                    >
                      <ng-container
                        [ngTemplateOutlet]="cellContent"
                        [ngTemplateOutletContext]="{ $implicit: row, field: field }"
                      />
                    </td>
                  }
                }
              </tr>
              @if (rowDetail && (expandedRowIds ?? expandedIds).includes(resolveId(row))) {
                <tr class="ntum-table-detail">
                  <td [attr.colspan]="columnCount">
                    <ng-container
                      [ngTemplateOutlet]="rowDetail.template"
                      [ngTemplateOutletContext]="{ $implicit: row, row: row }"
                    />
                  </td>
                </tr>
              }
            } @empty {
              <tr>
                <td class="ntum-table-empty" [attr.colspan]="columnCount">
                  {{ emptyText ?? emptyMessage }}
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
      <ng-template #cellContent let-row let-field="field">
        @if (field === actionsField) {
          @if (actionCell) {
            <ng-container
              [ngTemplateOutlet]="actionCell.template"
              [ngTemplateOutletContext]="{ $implicit: row, row: row }"
            />
          }
        } @else if (cellTemplate(field); as cell) {
          <ng-container
            [ngTemplateOutlet]="cell.template"
            [ngTemplateOutletContext]="{ $implicit: value(row, field), row: row }"
          />
        } @else {
          {{ value(row, field) }}
        }
      </ng-template>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .ntum-table-scroll {
      max-width: 100%;
      overflow: auto;
    }
    .ntum-table {
      width: 100%;
      min-width: 58rem;
      border-collapse: collapse;
      table-layout: fixed;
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
    }
    .ntum-table thead {
      background: var(--ntum-surface);
    }
    [data-variant='header-fix'] thead {
      position: sticky;
      top: 0;
      z-index: 1;
    }
    [data-variant='timesheet'] th {
      font-size: 0.8rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    [data-variant='timesheet'] td {
      padding-block: var(--ntum-space-4);
    }
    .ntum-table tbody tr:hover:not(.ntum-table-detail) {
      background: var(--ntum-surface);
    }
    .ntum-table-right {
      text-align: right;
    }
    .ntum-table-center {
      text-align: center;
    }
    .ntum-table-select,
    .ntum-table-selection-column {
      width: 3rem;
      text-align: center;
    }
    .ntum-table-sort {
      display: inline-flex;
      align-items: center;
      max-width: 100%;
      gap: var(--ntum-space-2);
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .ntum-table-sort:focus-visible,
    .ntum-table input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-table th:focus-visible,
    .ntum-table tr:focus-visible,
    .ntum-table-resize:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-table th {
      position: relative;
    }
    .ntum-table-resize {
      position: absolute;
      inset-block: 0;
      right: 0;
      width: 12px;
      cursor: col-resize;
    }
    .ntum-table-resize::after {
      content: '';
      position: absolute;
      inset-block: 20%;
      right: 5px;
      border-right: 2px solid var(--ntum-border);
    }
    .ntum-table th[draggable='true'],
    .ntum-table tr[draggable='true'] {
      cursor: grab;
    }
    .ntum-table-empty {
      color: var(--ntum-muted);
      text-align: center;
    }
    .ntum-table-detail {
      background: var(--ntum-surface);
    }
    .ntum-table-placeholder {
      display: block;
      width: 80%;
      height: 1rem;
      border-radius: 0.25rem;
      background: var(--ntum-border);
      opacity: 0.65;
    }
    .ntum-table-placeholder-short {
      width: 1rem;
    }
    @media (prefers-reduced-motion: no-preference) {
      .ntum-table-placeholder {
        animation: ntum-table-pulse 1.5s ease-in-out infinite alternate;
      }
    }
    @keyframes ntum-table-pulse {
      to {
        opacity: 0.25;
      }
    }
  `,
})
export class NtumTableComponent<T extends object = NtumTableRow> implements OnChanges {
  protected readonly actionsField = '__actions__';
  protected readonly skeletonRows = [0, 1, 2, 3];
  @Input({ required: true }) public caption!: string;
  @Input() public columns: readonly NtumTableColumn[] = [];
  @Input() public rows: readonly NtumTableRow[] = [];
  @Input() public data: readonly T[] | null = null;
  @Input() public fields: readonly string[] = [];
  @Input() public emptyMessage = 'No results';
  @Input() public emptyText: string | null = null;
  @Input() public variant: NtumTableVariant = 'flow';
  @Input() public sortable = true;
  @Input() public resizable = false;
  @Input() public draggable = false;
  @Input() public rowDraggable = false;
  @Input() public selectable = false;
  @Input() public rowId: ((row: T) => string | number) | null = null;
  @Input() public rowKey = 'id';
  @Input() public defaultSortField: string | null = null;
  @Input() public defaultSortDirection: NtumTableSortDirection = 'asc';
  @Input() public columnOrder: readonly string[] = [];
  @Input() public selectedIds: readonly (string | number)[] = [];
  @Input() public expandedIds: readonly (string | number)[] = [];
  @Input() public expandedRowIds: readonly (string | number)[] | null = null;
  @Input() public selectionResetNonce = 0;
  @Output() public readonly sortChange = new EventEmitter<NtumTableSortChange>();
  @Output() public readonly columnOrderChange = new EventEmitter<readonly string[]>();
  @Output() public readonly rowOrderChange = new EventEmitter<readonly T[]>();
  @Output() public readonly selectedIdsChange = new EventEmitter<readonly (string | number)[]>();
  @Output() public readonly selectionChange = new EventEmitter<NtumTableSelectionChange>();
  @Output() public readonly rowClick = new EventEmitter<T>();
  @ContentChildren(NtumTableHeaderDirective) public headers?: QueryList<NtumTableHeaderDirective>;
  @ContentChildren(NtumTableCellDirective) public cells?: QueryList<NtumTableCellDirective>;
  @ContentChild(NtumTableActionHeaderDirective)
  public actionHeader?: NtumTableActionHeaderDirective;
  @ContentChild(NtumTableActionCellDirective) public actionCell?: NtumTableActionCellDirective;
  @ContentChild(NtumTableRowDetailDirective) public rowDetail?: NtumTableRowDetailDirective;
  public sortField: string | null = null;
  public sortDirection: NtumTableSortDirection = 'asc';
  public draggedColumn: string | null = null;
  public draggedRow: T | null = null;
  private widths: Record<string, number> = {};
  private resizing: { field: string; startX: number; startWidth: number } | null = null;

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectionResetNonce'] && !changes['selectionResetNonce'].firstChange) {
      this.selectedIds = [];
      this.emitSelection();
    }
  }

  protected get sourceRows(): readonly T[] {
    return this.data ?? (this.rows as unknown as readonly T[]);
  }
  protected get displayedFields(): readonly string[] {
    const fields = [
      ...new Set(this.fields.length ? this.fields : this.columns.map((column) => column.key)),
    ].filter((field) => field && field !== this.actionsField);
    const ordered = [
      ...new Set(this.columnOrder.filter((field) => fields.includes(field))),
      ...fields.filter((field) => !this.columnOrder.includes(field)),
    ];
    return this.actionHeader || this.actionCell ? [...ordered, this.actionsField] : ordered;
  }
  protected get columnCount(): number {
    return Math.max(1, this.displayedFields.length + Number(this.selectable));
  }
  protected get visibleRows(): readonly T[] {
    const field = this.sortField ?? this.defaultSortField;
    if (!this.sortable || !field) return this.sourceRows;
    const direction = this.sortField ? this.sortDirection : this.defaultSortDirection;
    return [...this.sourceRows].sort((left, right) => {
      const a = this.value(left, field);
      const b = this.value(right, field);
      if (a == null) return b == null ? 0 : 1;
      if (b == null) return -1;
      const result =
        typeof a === 'number' && typeof b === 'number'
          ? a - b
          : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
      return direction === 'asc' ? result : -result;
    });
  }
  protected get allSelected(): boolean {
    return this.sourceRows.length > 0 && this.sourceRows.every((row) => this.isSelected(row));
  }
  protected get partiallySelected(): boolean {
    return !this.allSelected && this.sourceRows.some((row) => this.isSelected(row));
  }
  protected columnLabel(field: string): string {
    return this.columns.find((column) => column.key === field)?.header ?? field;
  }
  protected columnAlign(field: string): 'left' | 'center' | 'right' {
    return (
      this.columns.find((column) => column.key === field)?.align ??
      this.headerTemplate(field)?.textAlign ??
      'left'
    );
  }
  protected columnWidth(field: string): string | null {
    if (this.widths[field]) return `${this.widths[field]}px`;
    if (field === this.actionsField) return this.actionHeader?.width ?? null;
    return (
      this.columns.find((column) => column.key === field)?.width ??
      this.headerTemplate(field)?.width ??
      null
    );
  }
  protected columnSortable(field: string): boolean {
    return this.columns.find((column) => column.key === field)?.sortable !== false;
  }
  protected headerTemplate(field: string): NtumTableHeaderDirective | undefined {
    return this.headers?.find((header) => header.key === field);
  }
  protected cellTemplate(field: string): NtumTableCellDirective | undefined {
    return this.cells?.find((cell) => cell.key === field);
  }
  protected value(row: T, field: string): unknown {
    return (row as Record<string, unknown>)[field];
  }
  protected resolveId(row: T): string | number {
    const id = this.rowId?.(row) ?? this.value(row, this.rowKey);
    return typeof id === 'string' || typeof id === 'number' ? id : this.sourceRows.indexOf(row);
  }
  protected trackRow(row: T, index: number): string | number {
    return this.rowId || this.value(row, this.rowKey) != null ? this.resolveId(row) : index;
  }
  protected rowLabel(row: T): string {
    const firstField = this.fields[0] ?? this.columns[0]?.key ?? this.rowKey;
    return String(this.value(row, firstField) ?? this.resolveId(row) ?? 'row');
  }
  protected isSelected(row: T): boolean {
    return this.selectedIds.includes(this.resolveId(row));
  }
  protected toggleSort(field: string): void {
    const currentField = this.sortField ?? this.defaultSortField;
    const currentDirection = this.sortField ? this.sortDirection : this.defaultSortDirection;
    this.sortDirection = currentField === field && currentDirection === 'asc' ? 'desc' : 'asc';
    this.sortField = field;
    this.sortChange.emit({ field, direction: this.sortDirection });
  }
  protected selectAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedIds = checked ? this.sourceRows.map((row) => this.resolveId(row)) : [];
    this.emitSelection();
  }
  protected selectRow(row: T, event: Event): void {
    const id = this.resolveId(row);
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedIds = checked
      ? [...this.selectedIds, id]
      : this.selectedIds.filter((selected) => selected !== id);
    this.emitSelection();
  }
  private emitSelection(): void {
    this.selectedIdsChange.emit(this.selectedIds);
    this.selectionChange.emit({ selectedIds: this.selectedIds });
  }
  protected onRowClick(row: T, event: MouseEvent): void {
    if (
      (event.target as HTMLElement).closest(
        'button, a, input, select, textarea, label, [data-row-click-ignore]',
      )
    )
      return;
    this.rowClick.emit(row);
  }
  protected startColumnDrag(event: DragEvent, field: string): void {
    if (!this.draggable || field === this.actionsField) return;
    this.draggedColumn = field;
    event.dataTransfer?.setData('text/plain', field);
  }
  protected overColumn(event: DragEvent, field: string): void {
    if (this.draggedColumn && field !== this.actionsField) event.preventDefault();
  }
  protected dropColumn(event: DragEvent, field: string): void {
    if (!this.draggedColumn || field === this.actionsField || field === this.draggedColumn) return;
    event.preventDefault();
    this.moveColumn(this.draggedColumn, field);
    this.draggedColumn = null;
  }
  protected moveColumnByKey(event: Event, field: string, direction: number): void {
    if (!this.draggable) return;
    event.preventDefault();
    const keys = this.displayedFields.filter((key) => key !== this.actionsField);
    const target = keys[keys.indexOf(field) + direction];
    if (target) this.moveColumn(field, target);
  }
  private moveColumn(source: string, target: string): void {
    const current = this.displayedFields.filter((key) => key !== this.actionsField);
    const next = current.filter((key) => key !== source);
    next.splice(
      next.indexOf(target) + Number(current.indexOf(source) < current.indexOf(target)),
      0,
      source,
    );
    this.columnOrder = next;
    this.columnOrderChange.emit(next);
  }
  protected startRowDrag(event: DragEvent, row: T): void {
    if (!this.rowDraggable) return;
    this.draggedRow = row;
    event.dataTransfer?.setData('text/plain', String(this.resolveId(row)));
  }
  protected overRow(event: DragEvent): void {
    if (this.draggedRow) event.preventDefault();
  }
  protected dropRow(event: DragEvent, target: T): void {
    if (!this.draggedRow || this.draggedRow === target) return;
    event.preventDefault();
    this.moveRow(this.draggedRow, target);
    this.draggedRow = null;
  }
  protected moveRowByKey(event: Event, row: T, direction: number): void {
    if (!this.rowDraggable) return;
    event.preventDefault();
    const target = this.sourceRows[this.sourceRows.indexOf(row) + direction];
    if (target) this.moveRow(row, target);
  }
  private moveRow(source: T, target: T): void {
    const current = this.sourceRows;
    const next = this.sourceRows.filter((row) => row !== source);
    next.splice(
      next.indexOf(target) + Number(current.indexOf(source) < current.indexOf(target)),
      0,
      source,
    );
    this.data = next;
    this.rowOrderChange.emit(next);
  }
  protected startResize(event: PointerEvent, field: string): void {
    if (!this.resizable) return;
    event.preventDefault();
    const header = (event.target as HTMLElement).closest('th');
    this.resizing = {
      field,
      startX: event.clientX,
      startWidth: header?.getBoundingClientRect().width ?? 120,
    };
  }
  protected resizeByKey(event: Event, field: string, amount: number): void {
    event.preventDefault();
    const header = (event.target as HTMLElement).closest('th');
    const current = this.widths[field] ?? header?.getBoundingClientRect().width ?? 120;
    this.widths = { ...this.widths, [field]: Math.max(80, current + amount) };
  }
  @HostListener('document:pointermove', ['$event'])
  protected onPointerMove(event: PointerEvent): void {
    if (!this.resizing) return;
    const { field, startX, startWidth } = this.resizing;
    this.widths = { ...this.widths, [field]: Math.max(80, startWidth + event.clientX - startX) };
  }
  @HostListener('document:pointerup')
  protected stopResize(): void {
    this.resizing = null;
  }
}
