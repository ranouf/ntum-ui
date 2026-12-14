import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumPercentInputComponent } from './percent-input.component';

@Component({
  imports: [NtumPercentInputComponent, ReactiveFormsModule],
  template: `<ntum-percent-input
    label="Completion percentage"
    [formControl]="quantity"
    [required]="true"
    [min]="0"
    [max]="100"
    [step]="0.5"
    [error]="error"
  />`,
})
class TestHost {
  public readonly quantity = new FormControl<number | null>(null);
  public error: string | null = null;
}

describe('NtumPercentInputComponent', () => {
  it('converts native numeric input to number-or-null form values', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('number');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Completion percentage (%) *');
    expect(fixture.nativeElement.textContent).toContain('%');
    expect(fixture.componentInstance.quantity.hasError('required')).toBe(true);

    input.value = '42.5';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.quantity.value).toBe(42.5);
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
    control.setValue(2.25);
    expect(control.hasError('step')).toBe(true);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });
});
