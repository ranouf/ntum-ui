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
  it('selects a range in the two-calendar panel and updates a typed form value', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const control = fixture.componentInstance.range;
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-date-range-picker-trigger',
    ) as HTMLButtonElement;
    expect(trigger.textContent).toContain('Choose dates');
    expect(control.hasError('required')).toBe(true);

    control.setValue({ start: '2026-06-01', end: '2026-06-10' });
    fixture.detectChanges();
    expect(trigger.textContent).toContain('Jun 1, 2026');
    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const calendars = fixture.nativeElement.querySelectorAll(
      'ntum-calendar',
    ) as NodeListOf<HTMLElement>;
    expect(calendars.length).toBe(2);
    (calendars[0].querySelector('[data-date="2026-06-02"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (calendars[1].querySelector('[data-date="2026-07-05"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (
      fixture.nativeElement.querySelector(
        '.ntum-date-range-picker-actions ntum-button:last-child button',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(control.value).toEqual({ start: '2026-06-02', end: '2026-07-05' });
    expect(control.valid).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(control.touched).toBe(true);

    trigger.click();
    fixture.detectChanges();
    (
      fixture.nativeElement.querySelector(
        '.ntum-date-range-picker-actions ntum-button:first-child button',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(control.value).toBeNull();
    control.disable();
    fixture.detectChanges();
    expect(trigger.disabled).toBe(true);
  });

  it('validates range order, dates, bounds, and accessible errors', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Choose valid trip dates';
    fixture.detectChanges();
    const control = fixture.componentInstance.range;
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-date-range-picker-trigger',
    ) as HTMLButtonElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.getAttribute('aria-describedby')).toBe(error.id);
    control.setValue({ start: '2026-06-01', end: '' });
    expect(control.hasError('dateRangeIncomplete')).toBe(true);
    control.setValue({ start: '2026-06-10', end: '2026-06-01' });
    expect(control.hasError('dateRangeOrder')).toBe(true);
    control.setValue({ start: '2026-02-30', end: '2026-03-01' });
    expect(control.hasError('date')).toBe(true);
    control.setValue({ start: '2025-12-31', end: '2026-01-02' });
    expect(control.hasError('min')).toBe(true);
    control.setValue({ start: '2026-12-30', end: '2027-01-01' });
    expect(control.hasError('max')).toBe(true);
  });
});
