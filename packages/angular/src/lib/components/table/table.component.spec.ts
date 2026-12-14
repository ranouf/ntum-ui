import { ChangeDetectorRef, Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { NtumTableComponent } from './table.component';
import {
  NtumTableActionCellDirective,
  NtumTableActionHeaderDirective,
  NtumTableCellDirective,
  NtumTableHeaderDirective,
  NtumTableRowDetailDirective,
} from './table.directives';

@Component({
  standalone: true,
  imports: [
    NtumTableComponent,
    NtumTableHeaderDirective,
    NtumTableCellDirective,
    NtumTableActionHeaderDirective,
    NtumTableActionCellDirective,
    NtumTableRowDetailDirective,
  ],
  template: `
    <ntum-table
      caption="Project actions"
      [data]="data"
      [fields]="['name', 'tasks']"
      [sortable]="true"
      [selectable]="true"
      [draggable]="true"
      [rowDraggable]="true"
      [resizable]="true"
      [expandedIds]="['a']"
      [variant]="variant"
      (sortChange)="sort = $event.field + ':' + $event.direction"
      (selectedIdsChange)="selected = $event"
      (columnOrderChange)="columnOrder = $event"
      (rowOrderChange)="rowOrder = $event.map((row) => row.id)"
      (rowClick)="clicked = $event.id"
    >
      <ng-template ntumTableHeader="name" width="180px">Project</ng-template>
      <ng-template ntumTableCell="name" let-row="row"
        ><strong>{{ row.name }}</strong></ng-template
      >
      <ng-template ntumTableActionHeader>Actions</ng-template>
      <ng-template ntumTableActionCell let-row="row">
        <button type="button" class="row-action" (click)="action = row.id">Open</button>
      </ng-template>
      <ng-template ntumTableRowDetail let-row="row">Details for {{ row.name }}</ng-template>
    </ntum-table>
  `,
})
class TableHostComponent {
  public data = [
    { id: 'a', name: 'Atlas', tasks: 3 },
    { id: 'b', name: 'Orbit', tasks: 7 },
  ];
  public variant: 'flow' | 'skeleton' = 'flow';
  public sort = '';
  public selected: readonly (string | number)[] = [];
  public columnOrder: readonly string[] = [];
  public rowOrder: readonly string[] = [];
  public clicked = '';
  public action = '';
}

describe('NtumTableComponent', () => {
  it('renders a caption, column headers and row headers in native table markup', async () => {
    await TestBed.configureTestingModule({ imports: [NtumTableComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumTableComponent);
    fixture.componentInstance.caption = 'Projects';
    fixture.componentInstance.columns = [
      { key: 'name', header: 'Name' },
      { key: 'tasks', header: 'Tasks', align: 'right' },
    ];
    fixture.componentInstance.rows = [{ name: 'Atlas', tasks: 3 }];
    fixture.detectChanges();
    const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
    expect(table.caption?.textContent?.trim()).toBe('Projects');
    expect(table.querySelectorAll('thead th[scope="col"]').length).toBe(2);
    expect(table.querySelector('tbody th[scope="row"]')?.textContent?.trim()).toBe('Atlas');
    expect(table.querySelector('tbody td')?.textContent?.trim()).toBe('3');
    expect(table.querySelector('tbody td')?.classList.contains('ntum-table-right')).toBe(true);
  });

  it('renders an empty row spanning all columns', async () => {
    await TestBed.configureTestingModule({ imports: [NtumTableComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumTableComponent);
    fixture.componentInstance.caption = 'Projects';
    fixture.componentInstance.columns = [
      { key: 'name', header: 'Name' },
      { key: 'tasks', header: 'Tasks' },
    ];
    fixture.detectChanges();
    const empty = fixture.nativeElement.querySelector('tbody td') as HTMLTableCellElement;
    expect(empty.textContent?.trim()).toBe('No results');
    expect(empty.colSpan).toBe(2);
    fixture.componentRef.setInput('emptyText', 'Nothing here');
    fixture.detectChanges();
    expect(empty.textContent?.trim()).toBe('Nothing here');
  });

  it('clears selection when the reference reset nonce changes', async () => {
    await TestBed.configureTestingModule({ imports: [NtumTableComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumTableComponent);
    fixture.componentInstance.caption = 'Projects';
    fixture.componentInstance.columns = [{ key: 'name', header: 'Name' }];
    fixture.componentInstance.rows = [{ name: 'Atlas', id: 'atlas' }];
    fixture.componentInstance.selectedIds = ['atlas'];
    fixture.componentInstance.selectable = true;
    const events: (string | number)[][] = [];
    fixture.componentInstance.selectionChange.subscribe((change) =>
      events.push([...change.selectedIds]),
    );
    fixture.componentRef.setInput('selectionResetNonce', 0);
    fixture.detectChanges();
    fixture.componentRef.setInput('selectionResetNonce', 1);
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedIds).toEqual([]);
    expect(events).toEqual([[]]);
  });

  it('renders projected cells, actions and details while sorting and selecting rows', async () => {
    await TestBed.configureTestingModule({ imports: [TableHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(TableHostComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('thead')?.textContent).toContain('Project');
    expect(root.querySelector('tbody strong')?.textContent).toBe('Atlas');
    expect(root.querySelector('.ntum-table-detail')?.textContent).toContain('Details for Atlas');
    root.querySelector<HTMLButtonElement>('.row-action')?.click();
    expect(fixture.componentInstance.action).toBe('a');
    expect(fixture.componentInstance.clicked).toBe('');
    root.querySelectorAll<HTMLButtonElement>('.ntum-table-sort')[1]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.sort).toBe('tasks:asc');
    expect(root.querySelector('th[aria-sort="ascending"]')).not.toBeNull();
    root.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]')[0]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected).toEqual(['a']);
    root.querySelector<HTMLInputElement>('thead input[type="checkbox"]')?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected).toEqual(['a', 'b']);
  });

  it('shows skeleton rows and supports keyboard column and row reordering', async () => {
    await TestBed.configureTestingModule({ imports: [TableHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(TableHostComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    root
      .querySelectorAll<HTMLElement>('thead th[draggable="true"]')[0]
      ?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true }),
      );
    fixture.detectChanges();
    expect(fixture.componentInstance.columnOrder).toEqual(['tasks', 'name']);
    root
      .querySelectorAll<HTMLElement>('tbody tr[draggable="true"]')[0]
      ?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }),
      );
    fixture.detectChanges();
    expect(fixture.componentInstance.rowOrder).toEqual(['b', 'a']);
    const tableDebug = fixture.debugElement.query(By.directive(NtumTableComponent));
    tableDebug.componentInstance.variant = 'skeleton';
    tableDebug.injector.get(ChangeDetectorRef).markForCheck();
    fixture.detectChanges();
    expect(root.querySelector('table')?.getAttribute('aria-busy')).toBe('true');
    expect(root.querySelectorAll('tbody tr').length).toBe(4);
  });
});
