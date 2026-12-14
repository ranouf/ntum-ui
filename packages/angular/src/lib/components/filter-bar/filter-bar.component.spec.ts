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
});
