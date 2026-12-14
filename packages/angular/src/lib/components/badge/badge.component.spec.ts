import { TestBed } from '@angular/core/testing';
import { NtumBadgeComponent } from './badge.component';

describe('NtumBadgeComponent', () => {
  it('shows the requested semantic status without adding an interactive role', async () => {
    await TestBed.configureTestingModule({ imports: [NtumBadgeComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumBadgeComponent);
    fixture.componentRef.setInput('variant', 'success');
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('span') as HTMLSpanElement;
    expect(badge.classList.contains('ntum-badge--success')).toBe(true);
    expect(badge.hasAttribute('role')).toBe(false);
  });
});
