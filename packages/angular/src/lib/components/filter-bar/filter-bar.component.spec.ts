import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumFilterBarComponent } from './filter-bar.component';

@Component({
  imports: [NtumFilterBarComponent],
  template: `<ntum-filter-bar label="Project filters" (cleared)="clearCount = clearCount + 1">
    <label for="project-filter">Name</label>
    <input id="project-filter" />
  </ntum-filter-bar>`,
})
class TestHost {
  public clearCount = 0;
}

@Component({
  imports: [NtumFilterBarComponent],
  template: `<ntum-filter-bar label="Report filters" [showClear]="false">
    <input filterBarMain aria-label="Search reports" />
    <button filterBarActions type="button">Export reports</button>
  </ntum-filter-bar>`,
})
class SlottedHost {}

describe('NtumFilterBarComponent', () => {
  it('names projected filter controls and emits the clear action', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const search = fixture.nativeElement.querySelector('[role="search"]') as HTMLElement;
    expect(search.getAttribute('aria-label')).toBe('Project filters');
    expect(search.querySelector('input')?.labels?.[0]?.textContent).toBe('Name');
    const clear = search.querySelector('button') as HTMLButtonElement;
    expect(clear.type).toBe('button');
    clear.click();
    expect(fixture.componentInstance.clearCount).toBe(1);
  });

  it('separates the main search control from projected actions', async () => {
    await TestBed.configureTestingModule({ imports: [SlottedHost] }).compileComponents();
    const fixture = TestBed.createComponent(SlottedHost);
    fixture.detectChanges();
    const search = fixture.nativeElement.querySelector('[role="search"]') as HTMLElement;
    expect(search.querySelector('.ntum-filter-bar-fields input')?.getAttribute('aria-label')).toBe(
      'Search reports',
    );
    expect(search.querySelector('.ntum-filter-bar-actions button')?.textContent).toBe(
      'Export reports',
    );
    expect(search.querySelectorAll('button')).toHaveLength(1);
  });
});
