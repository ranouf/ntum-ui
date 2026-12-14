import { TestBed } from '@angular/core/testing';
import { NtumTableComponent } from './table.component';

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
  });
});
