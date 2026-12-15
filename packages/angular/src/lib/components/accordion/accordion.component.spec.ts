import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumAccordionComponent } from './accordion.component';

@Component({
  imports: [NtumAccordionComponent],
  template: `
    <ng-template #details><strong>Template details</strong></ng-template>
    <ntum-accordion
      label="Project details"
      [items]="[
        { id: 'overview', title: 'Overview', content: 'Project overview' },
        { id: 'unavailable', title: 'Unavailable', content: 'No access', disabled: true },
        { id: 'details', title: 'Details', template: details },
      ]"
      [(expandedIds)]="expandedIds"
    />
  `,
})
class TestHost {
  public expandedIds: readonly string[] = [];
}

@Component({
  imports: [NtumAccordionComponent],
  template: `
    <ntum-accordion label="Export details" variant="plain" [(open)]="open">
      <span accordionTitle>Export code</span>
      <p>Projected instructions</p>
    </ntum-accordion>
  `,
})
class ProjectedHost {
  public open = false;
}

describe('NtumAccordionComponent', () => {
  it('projects title and body with a two-way plain variant', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const details = fixture.nativeElement.querySelector('details') as HTMLDetailsElement;
    expect(details.classList.contains('ntum-accordion-plain')).toBe(true);
    expect(details.querySelector('summary')?.textContent).toContain('Export code');
    (details.querySelector('summary') as HTMLElement).click();
    fixture.detectChanges();
    expect(details.open).toBe(true);
    expect(fixture.componentInstance.open).toBe(true);
    expect(details.textContent).toContain('Projected instructions');
  });
  it('opens one native details item and renders a rich template', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const accordion = fixture.nativeElement.querySelector('.ntum-accordion') as HTMLElement;
    expect(accordion.getAttribute('aria-label')).toBe('Project details');
    const details = accordion.querySelectorAll('details');
    (details[0].querySelector('summary') as HTMLElement).click();
    fixture.detectChanges();
    expect(details[0].open).toBe(true);
    expect(fixture.componentInstance.expandedIds).toEqual(['overview']);
    (details[1].querySelector('summary') as HTMLElement).click();
    fixture.detectChanges();
    expect(details[1].open).toBe(false);
    (details[2].querySelector('summary') as HTMLElement).click();
    fixture.detectChanges();
    expect(details[0].open).toBe(false);
    expect(details[2].open).toBe(true);
    expect(details[2].textContent).toContain('Template details');
  });
});
