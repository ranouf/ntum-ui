import { TestBed } from '@angular/core/testing';
import { NtumAvatarComponent } from './avatar.component';

describe('NtumAvatarComponent', () => {
  it('renders labelled initials when no image is supplied', async () => {
    await TestBed.configureTestingModule({ imports: [NtumAvatarComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumAvatarComponent);
    fixture.componentRef.setInput('name', 'Ada Lovelace');
    fixture.detectChanges();
    const fallback = fixture.nativeElement.querySelector('[role="img"]') as HTMLElement;
    expect(fallback.getAttribute('aria-label')).toBe('Ada Lovelace');
    expect(fallback.textContent).toBe('AL');
  });
});
