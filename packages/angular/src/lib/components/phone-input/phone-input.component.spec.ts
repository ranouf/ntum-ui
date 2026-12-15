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

@Component({
  imports: [NtumPhoneInputComponent, ReactiveFormsModule],
  template: `<ntum-phone-input
    label="International phone"
    countryCode="+1"
    countryCodeId="phone-country"
    [formControl]="phone"
    (countryCodeChange)="countryCode = $event"
  />`,
})
class CountryHost {
  public readonly phone = new FormControl('123456789', { nonNullable: true });
  public countryCode = '+1';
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

  it('formats local digits and updates the country code through the shared dropdown', async () => {
    await TestBed.configureTestingModule({ imports: [CountryHost] }).compileComponents();
    const fixture = TestBed.createComponent(CountryHost);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('123 456-789');
    expect(input.placeholder).toBe('123 123-1234');
    fixture.componentInstance.phone.setValue('+14165550123');
    fixture.detectChanges();
    expect(input.value).toBe('416 555-0123');
    fixture.componentInstance.phone.setValue('123 456-789');
    fixture.detectChanges();
    const dropdown = host.querySelector('ntum-dropdown') as HTMLElement;
    expect(dropdown.querySelector('.ntum-dropdown-compact')).not.toBeNull();
    expect((dropdown.querySelector('.ntum-dropdown-trigger') as HTMLButtonElement).id).toBe(
      'phone-country',
    );
    (dropdown.querySelector('.ntum-dropdown-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    const frenchCode = Array.from(
      dropdown.querySelectorAll<HTMLButtonElement>('[role="option"]'),
    ).find((option) => option.textContent?.trim() === '+33') as HTMLButtonElement;
    frenchCode.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.countryCode).toBe('+33');
    expect(input.value).toBe('1 23 45 67 89');
    expect(fixture.componentInstance.phone.value).toBe('1 23 45 67 89');
    input.value = '123456789';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(input.value).toBe('1 23 45 67 89');
    fixture.componentInstance.phone.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
    expect((dropdown.querySelector('.ntum-dropdown-trigger') as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});
