import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumTabComponent, NtumTabsComponent } from './tabs.component';

@Component({
  imports: [NtumTabsComponent],
  template: `
    <button class="set-details" (click)="activeId = 'details'">Show details</button>
    <ng-template #details><strong>Details panel</strong></ng-template>
    <ntum-tabs
      label="Project sections"
      [tabs]="[
        { id: 'overview', label: 'Overview', content: 'Overview panel' },
        { id: 'archive', label: 'Archive', content: 'Unavailable', disabled: true },
        { id: 'details', label: 'Details', template: details },
      ]"
      [activeId]="activeId"
      (activeIdChange)="activeId = $event"
    />
  `,
})
class TestHost {
  public activeId = 'overview';
}

@Component({
  imports: [NtumTabsComponent, NtumTabComponent],
  template: `<ntum-tabs
    label="Status sections"
    [selectedIndex]="index"
    (selectedIndexChange)="index = $event"
  >
    <ntum-tab label="All" [count]="11"><strong>All projects</strong></ntum-tab>
    <ntum-tab label="Open" [count]="2"><strong>Open projects</strong></ntum-tab>
    <ntum-tab label="Archived" [disabled]="true">Archived projects</ntum-tab>
  </ntum-tabs>`,
})
class ProjectedHost {
  public index = 0;
}

describe('NtumTabsComponent', () => {
  it('links tabs to panels and skips disabled tabs with arrow keys', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const tablist = fixture.nativeElement.querySelector('[role="tablist"]') as HTMLElement;
    const tabs = tablist.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;
    expect(tablist.getAttribute('aria-label')).toBe('Project sections');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].disabled).toBe(true);
    expect(tabs[0].getAttribute('aria-controls')).toBe(
      fixture.nativeElement.querySelector('[role="tabpanel"]')?.id,
    );
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.activeId).toBe('details');
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    const panels = fixture.nativeElement.querySelectorAll(
      '[role="tabpanel"]',
    ) as NodeListOf<HTMLElement>;
    expect(panels[0].hidden).toBe(true);
    expect(panels[2].hidden).toBe(false);
    expect(panels[2].textContent).toContain('Details panel');
    tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.activeId).toBe('overview');
    expect(panels[0].textContent).toContain('Overview panel');

    (fixture.nativeElement.querySelector('.set-details') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
  });

  it('renders projected panels with counts and emits selected indexes', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const tabs = fixture.nativeElement.querySelectorAll(
      '[role="tab"]',
    ) as NodeListOf<HTMLButtonElement>;
    expect(tabs).toHaveLength(3);
    expect(tabs[0].textContent).toContain('11');
    expect(tabs[2].disabled).toBe(true);
    const panels = fixture.nativeElement.querySelectorAll(
      '[role="tabpanel"]',
    ) as NodeListOf<HTMLElement>;
    expect(panels[0].textContent).toContain('All projects');
    tabs[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.index).toBe(1);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(panels[1].textContent).toContain('Open projects');
    expect(panels[0].hidden).toBe(true);
  });
});
