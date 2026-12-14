import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumDatePickerComponent } from './date-picker.component';

@Component({
  imports: [NtumDatePickerComponent, ReactiveFormsModule],
  template: `<ntum-date-picker
    label="Start date"
    [formControl]="date"
    [required]="true"
    min="2026-01-01"
    max="2026-12-31"
    [error]="error"
  />`,
})
class TestHost {
  public readonly date = new FormControl('', { nonNullable: true });
  public error: string | null = null;
}

describe('NtumDatePickerComponent', () => {
  it('connects a native calendar input to an ISO date form value', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const control = fixture.componentInstance.date;
    expect(input.type).toBe('date');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Start date *');
    expect(control.hasError('required')).toBe(true);
    input.value = '2026-06-15';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(control.value).toBe('2026-06-15');
    expect(control.valid).toBe(true);
    control.setValue('2026-02-30');
    expect(control.hasError('date')).toBe(true);
    control.setValue('2025-12-31');
    expect(control.hasError('min')).toBe(true);
    control.setValue('2027-01-01');
    expect(control.hasError('max')).toBe(true);
    control.setValue('');
    expect(input.value).toBe('');
    input.dispatchEvent(new Event('blur'));
    expect(control.touched).toBe(true);
    control.disable();
    expect(input.disabled).toBe(true);
  });

  it('links a visible error to the native input', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Choose a date';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });
});
