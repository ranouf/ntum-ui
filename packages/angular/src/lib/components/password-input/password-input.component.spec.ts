import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumPasswordInputComponent } from './password-input.component';

@Component({
  imports: [NtumPasswordInputComponent, ReactiveFormsModule],
  template: `<ntum-password-input
    label="Password"
    [formControl]="password"
    [required]="true"
    [minLength]="8"
    [error]="error"
  />`,
})
class TestHost {
  public readonly password = new FormControl('', { nonNullable: true });
  public error: string | null = null;
}

describe('NtumPasswordInputComponent', () => {
  it('connects typed form values and toggles visibility without changing the value', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(input.type).toBe('password');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Password *');
    expect(button.getAttribute('aria-label')).toBe('Show password');
    expect(button.classList.contains('ntum-button--outline')).toBe(true);
    expect(button.querySelector('svg')).not.toBeNull();
    expect(fixture.componentInstance.password.hasError('required')).toBe(true);

    input.value = 'short';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.password.hasError('minlength')).toBe(true);
    fixture.componentInstance.password.setValue('secret123');
    expect(input.value).toBe('secret123');
    button.click();
    fixture.detectChanges();
    expect(input.type).toBe('text');
    expect(input.value).toBe('secret123');
    expect(button.getAttribute('aria-label')).toBe('Hide password');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.password.touched).toBe(true);
    fixture.componentInstance.password.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
    expect(button.disabled).toBe(true);
  });

  it('links visible error text to the native input', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Use at least 8 characters';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });

  it('supports a named password field without a visibility control', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumPasswordInputComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumPasswordInputComponent);
    fixture.componentRef.setInput('label', 'Confirmation password');
    fixture.componentRef.setInput('name', 'confirm-password');
    fixture.componentRef.setInput('showToggle', false);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.name).toBe('confirm-password');
    expect(input.type).toBe('password');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
});
