import { TestBed } from '@angular/core/testing';
import { NtumIconComponent } from './icon.component';

describe('NtumIconComponent', () => {
  it('is hidden when decorative and named when meaningful', async () => {
    await TestBed.configureTestingModule({ imports: [NtumIconComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumIconComponent);
    fixture.detectChanges();
    const icon = fixture.nativeElement.querySelector('.ntum-icon') as HTMLSpanElement;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    fixture.componentRef.setInput('decorative', false);
    fixture.detectChanges();
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.hasAttribute('role')).toBe(false);
    fixture.componentRef.setInput('label', 'Warning');
    fixture.detectChanges();
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-label')).toBe('Warning');
  });
});
