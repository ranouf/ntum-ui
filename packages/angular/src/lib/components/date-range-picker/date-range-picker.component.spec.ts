import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumDateRange, NtumDateRangePickerComponent } from './date-range-picker.component';

@Component({
  imports: [NtumDateRangePickerComponent, ReactiveFormsModule],
  template: `<ntum-date-range-picker
    label="Trip dates"
    [formControl]="range"
    [required]="true"
    min="2026-01-01"
    max="2026-12-31"
    [error]="error"
  />`,
})
class TestHost {
  public readonly range = new FormControl<NtumDateRange | null>(null);
  public error: string | null = null;
}

describe('NtumDateRangePickerComponent', () => {
  it('maps two native date fields to a single typed form value', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    const control = fixture.componentInstance.range;
    expect(inputs.length).toBe(2);
    expect(inputs[0].type).toBe('date');
    expect(inputs[0].labels?.[0]?.textContent).toBe('Start date');
    expect(control.hasError('required')).toBe(true);
    inputs[0].value = '2026-06-01';
    inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    expect(control.hasError('dateRangeIncomplete')).toBe(true);
    inputs[1].value = '2026-06-10';
    inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    expect(control.value).toEqual({ start: '2026-06-01', end: '2026-06-10' });
    expect(control.valid).toBe(true);
    control.setValue({ start: '2026-06-10', end: '2026-06-01' });
    expect(control.hasError('dateRangeOrder')).toBe(true);
    control.setValue({ start: '2026-02-30', end: '2026-03-01' });
    expect(control.hasError('date')).toBe(true);
    control.setValue({ start: '2025-12-31', end: '2026-01-02' });
    expect(control.hasError('min')).toBe(true);
    control.setValue({ start: '2026-12-30', end: '2027-01-01' });
    expect(control.hasError('max')).toBe(true);
    control.setValue(null);
    expect(inputs[0].value).toBe('');
    expect(inputs[1].value).toBe('');
    inputs[0].dispatchEvent(new Event('blur'));
    expect(control.touched).toBe(true);
    control.disable();
    expect(inputs[0].disabled).toBe(true);
    expect(inputs[1].disabled).toBe(true);
  });

  it('links a visible error to both native fields', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Choose valid trip dates';
    fixture.detectChanges();
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    for (const input of inputs) {
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toBe(error.id);
    }
  });
});
