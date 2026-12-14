import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumEmptyStateComponent } from './empty-state.component';

@Component({
  imports: [NtumEmptyStateComponent],
  template: `<ntum-empty-state title="No projects" description="Create one to get started">
    <button type="button">Create project</button>
  </ntum-empty-state>`,
})
class TestHost {}

describe('NtumEmptyStateComponent', () => {
  it('names the empty region and keeps projected actions interactive', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('section') as HTMLElement;
    expect(region.getAttribute('aria-label')).toBe('No projects');
    expect(region.textContent).toContain('Create one to get started');
    expect(region.querySelector('button')?.textContent).toBe('Create project');
  });
});
