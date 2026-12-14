import { TestBed } from '@angular/core/testing';
import { NtumDataGridComponent, NtumDataGridSort } from './data-grid.component';

describe('NtumDataGridComponent', () => {
  it('sorts a native table and emits sort changes', async () => {
    await TestBed.configureTestingModule({ imports: [NtumDataGridComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumDataGridComponent);
    const component = fixture.componentInstance;
    component.caption = 'Project grid';
    component.rowKey = 'id';
    component.columns = [
      { key: 'name', header: 'Project', sortable: true },
      { key: 'tasks', header: 'Tasks', sortable: true, align: 'right' },
    ];
    component.rows = [
      { id: 'b', name: 'Beta', tasks: 10 },
      { id: 'a', name: 'Alpha', tasks: 2 },
    ];
    const changes: NtumDataGridSort[] = [];
    component.sortChange.subscribe((sort) => changes.push(sort));
    fixture.detectChanges();
    const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
    expect(table.caption?.textContent?.trim()).toBe('Project grid');
    const sort = table.querySelector('button[aria-label="Sort by Tasks"]') as HTMLButtonElement;
    sort.click();
    fixture.detectChanges();
    expect(changes).toEqual([{ key: 'tasks', direction: 'asc' }]);
    expect(table.querySelector('th[aria-sort="ascending"]')?.textContent).toContain('Tasks');
    expect(table.querySelector('tbody th[scope="row"]')?.textContent?.trim()).toBe('Alpha');
    sort.click();
    fixture.detectChanges();
    expect(changes[1]).toEqual({ key: 'tasks', direction: 'desc' });
    expect(table.querySelector('tbody th[scope="row"]')?.textContent?.trim()).toBe('Beta');
  });

  it('selects rows with named native checkboxes and reports an empty collection', async () => {
    await TestBed.configureTestingModule({ imports: [NtumDataGridComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumDataGridComponent);
    const component = fixture.componentInstance;
    component.caption = 'Project grid';
    component.rowKey = 'id';
    component.columns = [{ key: 'name', header: 'Project' }];
    component.rows = [{ id: 'a', name: 'Alpha' }];
    const selections: Array<readonly (string | number)[]> = [];
    component.selectedKeysChange.subscribe((keys) => selections.push(keys));
    fixture.detectChanges();
    const checkbox = fixture.nativeElement.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    expect(checkbox.getAttribute('aria-label')).toBe('Select Alpha');
    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(selections).toEqual([['a']]);
    checkbox.click();
    fixture.detectChanges();
    expect(selections[1]).toEqual([]);
    fixture.componentRef.setInput('rows', []);
    fixture.detectChanges();
    const empty = fixture.nativeElement.querySelector(
      '.ntum-data-grid-empty',
    ) as HTMLTableCellElement;
    expect(empty.textContent?.trim()).toBe('No results');
    expect(empty.colSpan).toBe(2);
  });
});
