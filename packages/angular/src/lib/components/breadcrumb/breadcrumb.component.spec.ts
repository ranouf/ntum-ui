import { TestBed } from '@angular/core/testing';
import { NtumBreadcrumbComponent } from './breadcrumb.component';

describe('NtumBreadcrumbComponent', () => {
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
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe('Atlas');
    expect(nav.querySelectorAll('a').length).toBe(2);
  });
});
