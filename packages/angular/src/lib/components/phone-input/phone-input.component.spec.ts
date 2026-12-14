import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumPhoneInputComponent } from './phone-input.component';

@Component({
  imports: [NtumPhoneInputComponent, ReactiveFormsModule],
  template: `<ntum-phone-input
    label="Phone number"
    [formControl]="phone"
    [required]="true"
    [pattern]="phonePattern"
    [error]="error"
  />`,
})
class TestHost {
  public readonly phone = new FormControl('', { nonNullable: true });
  public readonly phonePattern = '^\\+?[0-9]{7,15}$';
  public error: string | null = null;
}

describe('NtumPhoneInputComponent', () => {
  it('uses native telephone input and application-supplied pattern validation', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('tel');
    expect(input.autocomplete).toBe('tel');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Phone number *');
    expect(fixture.componentInstance.phone.hasError('required')).toBe(true);

    input.value = 'abc';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.phone.hasError('pattern')).toBe(true);
    input.value = '+14165550123';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.phone.value).toBe('+14165550123');
    expect(fixture.componentInstance.phone.valid).toBe(true);
    fixture.componentInstance.phone.setValue('');
    expect(input.value).toBe('');
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.phone.touched).toBe(true);
    fixture.componentInstance.phone.disable();
    expect(input.disabled).toBe(true);
  });

  it('links visible error text to the native input', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Enter a phone number';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });
});
