import { TestBed } from '@angular/core/testing';
import { NtumLinkComponent } from './link.component';

describe('NtumLinkComponent', () => {
  it('keeps native link semantics and marks the current page', async () => {
    await TestBed.configureTestingModule({ imports: [NtumLinkComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumLinkComponent);
    fixture.componentRef.setInput('href', '/docs');
    fixture.componentRef.setInput('current', 'page');
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.getAttribute('aria-current')).toBe('page');
  });
});
