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
    [allowedDates]="allowedDates"
    [error]="error"
  />`,
})
class TestHost {
  public readonly date = new FormControl('', { nonNullable: true });
  public error: string | null = null;
  public allowedDates: readonly string[] | null = null;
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

  it('selects an allowed day from the calendar and returns focus to its trigger', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.date.setValue('2026-06-15');
    fixture.componentInstance.allowedDates = ['2026-06-15', '2026-06-16'];
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-date-picker-trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    expect(panel.getAttribute('aria-label')).toBe('Start date calendar');
    expect((panel.querySelector('[data-date="2026-06-17"]') as HTMLButtonElement).disabled).toBe(
      true,
    );
    (panel.querySelector('[data-date="2026-06-16"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.date.value).toBe('2026-06-16');
    expect((fixture.nativeElement.querySelector('input') as HTMLInputElement).value).toBe(
      '2026-06-16',
    );
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(trigger);
    fixture.componentInstance.date.setValue('2026-06-17');
    expect(fixture.componentInstance.date.hasError('allowedDates')).toBe(true);
    trigger.click();
    fixture.detectChanges();
    fixture.nativeElement.ownerDocument.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });
});
