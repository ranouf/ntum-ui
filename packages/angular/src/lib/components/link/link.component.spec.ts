import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumLinkComponent } from './link.component';

@Component({
  imports: [NtumLinkComponent],
  template: `
    <ntum-link variant="navigation-back" [routerLink]="['/reports']" (navigate)="path = $event">
      Back to reports
    </ntum-link>
    <ntum-link variant="list-item" href="#inbox" selected>Inbox</ntum-link>
    <ntum-link (activated)="actions = actions + 1">Refresh</ntum-link>
  `,
})
class ReferenceHost {
  public path = '';
  public actions = 0;
}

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

  it('renders reference variants, SPA navigation and a native action button', async () => {
    await TestBed.configureTestingModule({ imports: [ReferenceHost] }).compileComponents();
    const fixture = TestBed.createComponent(ReferenceHost);
    fixture.detectChanges();
    const links = fixture.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>;
    expect(links[0]?.getAttribute('href')).toBe('/reports');
    expect(links[0]?.querySelector('ntum-icon svg')).not.toBeNull();
    links[0]?.click();
    expect(fixture.componentInstance.path).toBe('/reports');
    expect(links[1]?.dataset['variant']).toBe('list-item');
    expect(links[1]?.getAttribute('aria-current')).toBe('page');
    const action = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(action.classList.contains('ntum-button--ghost')).toBe(true);
    action.click();
    expect(fixture.componentInstance.actions).toBe(1);
  });
});
