import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { NtumActiveFilterValueDirective } from './active-filter-value.directive';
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

@Component({
  imports: [NtumActiveFiltersComponent, NtumActiveFilterValueDirective],
  template: `
    <ntum-active-filters
      [form]="form"
      [controlLabels]="{ region: 'Region', createdRange: 'Date created' }"
      (activeFiltersCountChange)="count = $event"
    >
      <ng-template controlName="createdRange" let-range>
        {{ range.from }} – {{ range.to }}
      </ng-template>
    </ntum-active-filters>
  `,
})
class FormHost {
  public form = new FormGroup({
    region: new FormControl<string[]>([], { nonNullable: true }),
    createdRange: new FormControl<{ from: string; to: string } | null>(null),
  });
  public count = -1;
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
    (region.querySelector('.ntum-active-filters-clear button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(region.textContent).toContain('No active filters');
  });

  it('derives badges from form values, projects objects and removes array entries', async () => {
    await TestBed.configureTestingModule({ imports: [FormHost] }).compileComponents();
    const fixture = TestBed.createComponent(FormHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    host.form.controls.region.setValue(['North', 'South']);
    host.form.controls.createdRange.setValue({ from: '2026-10-01', to: '2026-10-31' });
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('section') as HTMLElement;
    expect(host.count).toBe(3);
    expect(region.querySelectorAll('ntum-badge').length).toBe(3);
    expect(region.textContent).toContain('2026-10-01 – 2026-10-31');
    (
      region.querySelector('button[aria-label="Remove Region filter"]') as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(host.form.controls.region.value).toEqual(['South']);
    expect(host.count).toBe(2);
    (region.querySelector('.ntum-active-filters-clear button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.form.controls.region.value).toEqual([]);
    expect(host.form.controls.createdRange.value).toBeNull();
    expect(host.count).toBe(0);
  });
});
