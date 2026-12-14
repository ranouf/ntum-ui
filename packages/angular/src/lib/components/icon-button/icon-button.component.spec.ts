import { TestBed } from '@angular/core/testing';
import { NtumIconButtonComponent } from './icon-button.component';

describe('NtumIconButtonComponent', () => {
  it('exposes a native, named action and blocks disabled interaction', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumIconButtonComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumIconButtonComponent);
    fixture.componentRef.setInput('label', 'Close dialog');
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Close dialog');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.disabled).toBe(true);
  });
});
