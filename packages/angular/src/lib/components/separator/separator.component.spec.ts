import { TestBed } from '@angular/core/testing';
import { NtumSeparatorComponent } from './separator.component';

describe('NtumSeparatorComponent', () => {
  it('announces vertical orientation only for a meaningful separator', async () => {
    await TestBed.configureTestingModule({ imports: [NtumSeparatorComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumSeparatorComponent);
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();
    const separator = fixture.nativeElement.querySelector('.ntum-separator') as HTMLDivElement;
    expect(separator.getAttribute('role')).toBe('separator');
    expect(separator.getAttribute('aria-orientation')).toBe('vertical');
    fixture.componentRef.setInput('decorative', true);
    fixture.detectChanges();
    expect(separator.getAttribute('role')).toBe('none');
    expect(separator.hasAttribute('aria-orientation')).toBe(false);
  });
});
