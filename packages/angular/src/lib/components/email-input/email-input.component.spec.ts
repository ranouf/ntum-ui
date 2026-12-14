import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumEmailInputComponent } from './email-input.component';

@Component({
  imports: [NtumEmailInputComponent, ReactiveFormsModule],
  template: `<ntum-email-input
    label="Email address"
    [formControl]="email"
    [required]="true"
    [error]="error"
  />`,
})
class TestHost {
  public readonly email = new FormControl('', { nonNullable: true });
  public error: string | null = null;
}

describe('NtumEmailInputComponent', () => {
  it('connects native email input and email validation to a typed form', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('email');
    expect(input.autocomplete).toBe('email');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Email address *');
    expect(fixture.componentInstance.email.hasError('required')).toBe(true);

    input.value = 'invalid';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.email.hasError('email')).toBe(true);
    input.value = 'ada@example.com';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.email.value).toBe('ada@example.com');
    expect(fixture.componentInstance.email.valid).toBe(true);
    fixture.componentInstance.email.setValue('');
    expect(input.value).toBe('');
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.email.touched).toBe(true);
    fixture.componentInstance.email.disable();
    expect(input.disabled).toBe(true);
  });

  it('links visible error text to the native input', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Enter a valid email';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });

  it('renders the mail icon, trims on blur and supports an icon-free readonly field', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost, NtumEmailInputComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(fixture.nativeElement.querySelector('.ntum-email-input-icon')).not.toBeNull();
    input.value = '  ada@example.com  ';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(input.value).toBe('ada@example.com');
    expect(fixture.componentInstance.email.value).toBe('ada@example.com');
    expect(fixture.componentInstance.email.valid).toBe(true);

    const readonlyFixture = TestBed.createComponent(NtumEmailInputComponent);
    readonlyFixture.componentRef.setInput('label', 'Reference email');
    readonlyFixture.componentRef.setInput('showIcon', false);
    readonlyFixture.componentRef.setInput('readOnly', true);
    readonlyFixture.componentRef.setInput('autocomplete', 'off');
    readonlyFixture.componentRef.setInput('name', 'reference-email');
    readonlyFixture.detectChanges();
    const readonlyInput = readonlyFixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(readonlyFixture.nativeElement.querySelector('.ntum-email-input-icon')).toBeNull();
    expect(readonlyInput.readOnly).toBe(true);
    expect(readonlyInput.name).toBe('reference-email');
    expect(readonlyInput.autocomplete).toBe('off');
  });
});
