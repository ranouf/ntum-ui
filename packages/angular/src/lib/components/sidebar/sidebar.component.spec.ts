import { TestBed } from '@angular/core/testing';
import { LucideActivity } from '@lucide/angular';
import { NtumSidebarComponent } from './sidebar.component';

describe('NtumSidebarComponent', () => {
  it('renders named native links and marks the current page', async () => {
    await TestBed.configureTestingModule({ imports: [NtumSidebarComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumSidebarComponent);
    fixture.componentRef.setInput('label', 'Project navigation');
    fixture.componentRef.setInput('items', [
      { id: 'overview', label: 'Overview', href: '#overview' },
      { id: 'activity', label: 'Activity', href: '#activity' },
    ]);
    fixture.componentRef.setInput('currentId', 'overview');
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    expect(nav.getAttribute('aria-label')).toBe('Project navigation');
    const links = nav.querySelectorAll('a');
    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[0].getAttribute('href')).toBe('#overview');
    expect(links[1].hasAttribute('aria-current')).toBe(false);
  });

  it('opens a group containing the current page and toggles nested destinations', async () => {
    await TestBed.configureTestingModule({ imports: [NtumSidebarComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumSidebarComponent);
    fixture.componentRef.setInput('label', 'Workspace');
    fixture.componentRef.setInput('currentId', 'audit');
    fixture.componentRef.setInput('items', [
      {
        id: 'monitoring',
        label: 'Monitoring',
        icon: LucideActivity,
        children: [
          { id: 'audit', label: 'Audits', href: '/audits' },
          { id: 'hidden', label: 'Private', href: '/private', hidden: true },
        ],
      },
    ]);
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    const trigger = nav.querySelector('button') as HTMLButtonElement;
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(nav.querySelector('a[aria-current="page"]')?.textContent).toContain('Audits');
    expect(nav.textContent).not.toContain('Private');
    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(nav.querySelector('a')).toBeNull();
    trigger.click();
    fixture.detectChanges();
    expect(nav.querySelector('a')?.getAttribute('href')).toBe('/audits');
  });
});
