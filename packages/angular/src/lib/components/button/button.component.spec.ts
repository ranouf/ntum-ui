import { TestBed } from '@angular/core/testing';
import { NtumButtonComponent } from './button.component';
import { NtumButtonSize, NtumButtonVariant } from './button.types';

describe('NtumButtonComponent', () => {
  it('uses a native button', async () => {
    await TestBed.configureTestingModule({ imports: [NtumButtonComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumButtonComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).not.toBeNull();
  });

  it('applies public variants, sizes and disabled state', async () => {
    await TestBed.configureTestingModule({ imports: [NtumButtonComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumButtonComponent);
    fixture.componentRef.setInput('variant', NtumButtonVariant.Outline);
    fixture.componentRef.setInput('size', NtumButtonSize.Large);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.classList.contains('ntum-button--outline')).toBe(true);
    expect(button.classList.contains('ntum-button--large')).toBe(true);
    expect(button.disabled).toBe(true);
  });
});
