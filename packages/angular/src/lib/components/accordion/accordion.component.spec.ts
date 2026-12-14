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

describe('NtumAccordionComponent', () => {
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
