import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumActiveFilter, NtumActiveFiltersComponent } from './active-filters.component';

@Component({
  imports: [NtumActiveFiltersComponent],
  template: `<ntum-active-filters
    [filters]="filters"
    (removed)="remove($event)"
    (cleared)="filters = []"
  />`,
})
class TestHost {
  public filters: readonly NtumActiveFilter[] = [
    { key: 'region', label: 'Region', value: 'North' },
    { key: 'status', label: 'Status', value: 'Open' },
  ];
  public remove(key: string): void {
    this.filters = this.filters.filter((filter) => filter.key !== key);
  }
}

describe('NtumActiveFiltersComponent', () => {
  it('renders named removal controls and clears filters', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('section') as HTMLElement;
    expect(region.getAttribute('aria-label')).toBe('Active filters');
    expect(region.querySelectorAll('li').length).toBe(2);
    (
      region.querySelector('button[aria-label="Remove Region filter"]') as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.filters).toEqual([
      { key: 'status', label: 'Status', value: 'Open' },
    ]);
    (region.querySelector('.ntum-active-filters-clear') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(region.textContent).toContain('No active filters');
  });
});
