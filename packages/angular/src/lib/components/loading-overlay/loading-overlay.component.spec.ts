import { TestBed } from '@angular/core/testing';
import { NtumLoadingOverlayComponent } from './loading-overlay.component';

describe('NtumLoadingOverlayComponent', () => {
  it('makes pending content inert and restores it after loading', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumLoadingOverlayComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumLoadingOverlayComponent);
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('label', 'Refreshing report');
    fixture.detectChanges();
    const region = fixture.nativeElement.querySelector('.ntum-loading-region') as HTMLElement;
    const content = fixture.nativeElement.querySelector('.ntum-loading-content') as HTMLElement;
    expect(region.getAttribute('aria-busy')).toBe('true');
    expect(content.hasAttribute('inert')).toBe(true);
    expect(region.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe(
      'Refreshing report',
    );
    expect(region.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(region.querySelector('ntum-spinner [aria-hidden="true"]')).not.toBeNull();
    fixture.componentRef.setInput('loading', false);
    fixture.detectChanges();
    expect(region.getAttribute('aria-busy')).toBe('false');
    expect(content.hasAttribute('inert')).toBe(false);
    expect(region.querySelector('[role="status"]')).toBeNull();
  });
});
