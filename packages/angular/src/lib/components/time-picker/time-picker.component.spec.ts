import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumTimePickerComponent } from './time-picker.component';

@Component({
  imports: [NtumTimePickerComponent, ReactiveFormsModule],
  template: `<ntum-time-picker
    label="Start time"
    [formControl]="time"
    [required]="true"
    min="09:00"
    max="17:00"
    [error]="error"
  />`,
})
class TestHost {
  public readonly time = new FormControl('', { nonNullable: true });
  public error: string | null = null;
}

describe('NtumTimePickerComponent', () => {
  it('connects a native time input to a 24-hour HH:mm form value', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const control = fixture.componentInstance.time;
    expect(input.type).toBe('time');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Start time *');
    expect(control.hasError('required')).toBe(true);
    input.value = '14:30';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(control.value).toBe('14:30');
    expect(control.valid).toBe(true);
    control.setValue('25:00');
    expect(control.hasError('time')).toBe(true);
    control.setValue('08:30');
    expect(control.hasError('min')).toBe(true);
    control.setValue('17:30');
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
    fixture.componentInstance.error = 'Choose a time';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });

  it('selects a bounded hour and minute from the panel and updates the form', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-time-picker-trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    expect(panel.getAttribute('aria-label')).toBe('Start time choices');
    const hours = panel.querySelectorAll('.ntum-time-picker-column')[0] as HTMLElement;
    const minutes = panel.querySelectorAll('.ntum-time-picker-column')[1] as HTMLElement;
    expect(
      (
        Array.from(hours.querySelectorAll('button')).find(
          (button) => button.textContent?.trim() === '08',
        ) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    (
      Array.from(hours.querySelectorAll('button')).find(
        (button) => button.textContent?.trim() === '14',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    (
      Array.from(minutes.querySelectorAll('button')).find(
        (button) => button.textContent?.trim() === '30',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.time.value).toBe('14:30');
    expect((fixture.nativeElement.querySelector('input') as HTMLInputElement).value).toBe('14:30');
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(trigger);
  });
});
