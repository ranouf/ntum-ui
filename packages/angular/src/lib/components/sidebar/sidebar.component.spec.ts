import { TestBed } from '@angular/core/testing';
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
});
