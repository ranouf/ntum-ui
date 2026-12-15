import { TestBed } from '@angular/core/testing';
import { LucideInfo } from '@lucide/angular';
import type { ActivatedRouteSnapshot } from '@angular/router';
import { NtumBreadcrumbComponent, type NtumBreadcrumbRouteSnapshot } from './breadcrumb.component';

describe('NtumBreadcrumbComponent', () => {
  it('derives titled route ancestors and emits SPA navigation without losing native links', async () => {
    const acceptsAngularRoute = (snapshot: ActivatedRouteSnapshot): NtumBreadcrumbRouteSnapshot =>
      snapshot;
    expect(acceptsAngularRoute({} as ActivatedRouteSnapshot)).toBeDefined();
    await TestBed.configureTestingModule({
      imports: [NtumBreadcrumbComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumBreadcrumbComponent);
    fixture.componentRef.setInput('routeSnapshot', {
      url: [],
      firstChild: {
        data: { title: 'routes.projects' },
        url: [{ path: 'projects' }],
        firstChild: { data: { title: 'routes.atlas' }, url: [{ path: 'atlas' }] },
      },
    });
    fixture.componentRef.setInput('icon', LucideInfo);
    fixture.componentRef.setInput('titleMap', {
      'routes.projects': 'Projects',
      'routes.atlas': 'Atlas',
    });
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    const links = nav.querySelectorAll('a');
    expect(links.length).toBe(2);
    expect(links[0].getAttribute('href')).toBe('/secured/dashboard');
    expect(links[1].getAttribute('href')).toBe('/projects');
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toContain('Atlas');
    expect(nav.querySelector('[aria-current="page"] svg')).not.toBeNull();
    const navigated = vi.fn();
    fixture.componentInstance.navigate.subscribe(navigated);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    links[1].dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(navigated).toHaveBeenCalledWith('/projects');
  });
  it('renders native ancestor links and marks the last item current', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumBreadcrumbComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumBreadcrumbComponent);
    fixture.componentInstance.items = [
      { label: 'Home', href: '/' },
      { label: 'Projects', href: '/projects' },
      { label: 'Atlas' },
    ];
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    expect(nav.getAttribute('aria-label')).toBe('Breadcrumb');
    expect(nav.querySelectorAll('ol > li').length).toBe(3);
    expect(nav.querySelector('a')?.getAttribute('href')).toBe('/');
    expect(nav.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('Atlas');
    expect(nav.querySelectorAll('a').length).toBe(2);
  });
});
