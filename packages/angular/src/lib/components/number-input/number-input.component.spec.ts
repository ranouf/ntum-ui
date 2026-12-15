import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumNumberInputComponent } from './number-input.component';

@Component({
  imports: [NtumNumberInputComponent, ReactiveFormsModule],
  template: `<ntum-number-input
    label="Quantity"
    [formControl]="quantity"
    [required]="true"
    [min]="0"
    [max]="10"
    [step]="0.5"
    [error]="error"
  />`,
})
class TestHost {
  public readonly quantity = new FormControl<number | null>(null);
  public error: string | null = null;
}

@Component({
  imports: [NtumNumberInputComponent, ReactiveFormsModule],
  template: `
    <ntum-number-input label="Hours" variant="integer" [formControl]="hours" />
    <ntum-number-input
      label="Decimal quantity"
      variant="decimal"
      name="decimal-quantity"
      autocomplete="off"
      [readOnly]="readOnly"
      [formControl]="decimalQuantity"
    />
  `,
})
class VariantHost {
  public readonly hours = new FormControl<number | null>(null);
  public readonly decimalQuantity = new FormControl<number | null>(null);
  public readOnly = false;
}

describe('NtumNumberInputComponent', () => {
  it('converts native numeric input to number-or-null form values', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('number');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Quantity *');
    expect(fixture.componentInstance.quantity.hasError('required')).toBe(true);

    input.value = '2.5';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.quantity.value).toBe(2.5);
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
    control.setValue(10.5);
    expect(control.hasError('max')).toBe(true);
    control.setValue(2.25);
    expect(control.hasError('step')).toBe(true);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });

  it('sanitizes Emprez integer and decimal variants while keeping numeric form values', async () => {
    await TestBed.configureTestingModule({ imports: [VariantHost] }).compileComponents();
    const fixture = TestBed.createComponent(VariantHost);
    fixture.detectChanges();
    const [integer, decimal] = Array.from(
      fixture.nativeElement.querySelectorAll('input'),
    ) as HTMLInputElement[];
    expect(integer.type).toBe('text');
    expect(integer.inputMode).toBe('numeric');
    expect(integer.pattern).toBe('[0-9]*');
    integer.value = 'a1-2.3';
    integer.dispatchEvent(new Event('input', { bubbles: true }));
    expect(integer.value).toBe('123');
    expect(fixture.componentInstance.hours.value).toBe(123);
    const blockedKey = new KeyboardEvent('keydown', { key: '.', cancelable: true, bubbles: true });
    integer.dispatchEvent(blockedKey);
    expect(blockedKey.defaultPrevented).toBe(true);

    expect(decimal.inputMode).toBe('decimal');
    expect(decimal.name).toBe('decimal-quantity');
    expect(decimal.autocomplete).toBe('off');
    decimal.value = '12,345x';
    decimal.dispatchEvent(new Event('input', { bubbles: true }));
    expect(decimal.value).toBe('12,34');
    expect(fixture.componentInstance.decimalQuantity.value).toBe(12.34);
    fixture.componentInstance.decimalQuantity.setValue(1.005);
    expect(fixture.componentInstance.decimalQuantity.hasError('decimal')).toBe(true);
    fixture.componentInstance.hours.setValue(1.5);
    expect(fixture.componentInstance.hours.hasError('integer')).toBe(true);

    const components = fixture.debugElement.queryAll(By.directive(NtumNumberInputComponent));
    components[1].componentInstance.focus();
    expect(document.activeElement).toBe(decimal);
  });

  it('supports readonly decimal fields', async () => {
    await TestBed.configureTestingModule({ imports: [VariantHost] }).compileComponents();
    const fixture = TestBed.createComponent(VariantHost);
    fixture.componentInstance.readOnly = true;
    fixture.componentInstance.decimalQuantity.setValue(2.5);
    fixture.detectChanges();
    const decimal = fixture.nativeElement.querySelectorAll('input')[1] as HTMLInputElement;
    expect(decimal.readOnly).toBe(true);
    expect(decimal.value).toBe('2.5');
  });
});
