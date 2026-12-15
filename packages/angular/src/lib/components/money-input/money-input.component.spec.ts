import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumMoneyInputComponent } from './money-input.component';

@Component({
  imports: [NtumMoneyInputComponent, ReactiveFormsModule],
  template: `<ntum-money-input
    label="Budget"
    currency="CAD"
    [formControl]="quantity"
    [required]="true"
    [min]="0"
    [max]="100"
    [error]="error"
  />`,
})
class TestHost {
  public readonly quantity = new FormControl<number | null>(null);
  public error: string | null = null;
}

@Component({
  imports: [NtumMoneyInputComponent, ReactiveFormsModule],
  template: `
    <ntum-money-input
      label="Hourly rate"
      variant="formatted"
      currency="CAD"
      name="hourly-rate"
      autocomplete="off"
      [formControl]="rate"
    />
    <ntum-money-input
      label="Calculated amount"
      variant="formatted"
      currency="EUR"
      [formControl]="calculated"
      [displayValue]="preview"
      [readOnly]="true"
    />
  `,
})
class FormattedHost {
  public readonly rate = new FormControl<number | null>(16.6);
  public readonly calculated = new FormControl<number | null>(9);
  public preview = 12.3;
}

describe('NtumMoneyInputComponent', () => {
  it('converts native numeric input to number-or-null form values', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('number');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Budget (CAD) *');
    expect(fixture.componentInstance.quantity.hasError('required')).toBe(true);

    input.value = '2.55';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.quantity.value).toBe(2.55);
    expect(fixture.componentInstance.quantity.valid).toBe(true);
    fixture.componentInstance.quantity.setValue(null);
    expect(input.value).toBe('');
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.quantity.touched).toBe(true);
    fixture.componentInstance.quantity.disable();
    expect(input.disabled).toBe(true);
  });

  it('validates min, max and step with visible error semantics', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Enter a valid quantity';
    fixture.detectChanges();
    const control = fixture.componentInstance.quantity;
    control.setValue(-0.5);
    expect(control.hasError('min')).toBe(true);
    control.setValue(100.5);
    expect(control.hasError('max')).toBe(true);
    control.setValue(2.255);
    expect(control.hasError('step')).toBe(true);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });

  it('formats the reference text variant while preserving numeric form values', async () => {
    await TestBed.configureTestingModule({ imports: [FormattedHost] }).compileComponents();
    const fixture = TestBed.createComponent(FormattedHost);
    fixture.detectChanges();
    const [rate, calculated] = Array.from(
      fixture.nativeElement.querySelectorAll('input'),
    ) as HTMLInputElement[];
    expect(rate.type).toBe('text');
    expect(rate.inputMode).toBe('decimal');
    expect(rate.name).toBe('hourly-rate');
    expect(rate.autocomplete).toBe('off');
    expect(rate.value).toBe('16.60');
    rate.value = '12,345x';
    rate.dispatchEvent(new Event('input', { bubbles: true }));
    expect(rate.value).toBe('12.34');
    expect(fixture.componentInstance.rate.value).toBe(12.34);
    rate.value = '5';
    rate.dispatchEvent(new Event('input', { bubbles: true }));
    rate.dispatchEvent(new Event('blur'));
    expect(rate.value).toBe('5.00');
    expect(fixture.componentInstance.rate.value).toBe(5);
    fixture.componentInstance.rate.setValue(3.1);
    expect(rate.value).toBe('3.10');
    fixture.componentInstance.rate.setValue(3.123);
    expect(fixture.componentInstance.rate.hasError('decimal')).toBe(true);

    expect(calculated.readOnly).toBe(true);
    expect(calculated.value).toBe('12.30');
    expect(fixture.componentInstance.calculated.value).toBe(9);
    expect(fixture.nativeElement.textContent).toContain('EUR');
  });
});
