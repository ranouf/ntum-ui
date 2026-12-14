import { TestBed } from '@angular/core/testing';
import { NtumCalendarComponent } from './calendar.component';

describe('NtumCalendarComponent', () => {
  it('selects a date in the visible month and excludes dates outside its range', async () => {
    await TestBed.configureTestingModule({ imports: [NtumCalendarComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumCalendarComponent);
    fixture.componentRef.setInput('label', 'Schedule date');
    fixture.componentRef.setInput('value', '2026-12-14');
    fixture.componentRef.setInput('min', '2026-12-10');
    fixture.detectChanges();
    const early = fixture.nativeElement.querySelector(
      '[data-date="2026-12-09"]',
    ) as HTMLButtonElement;
    const selected = fixture.nativeElement.querySelector(
      '[data-date="2026-12-14"]',
    ) as HTMLButtonElement;
    expect(early.disabled).toBe(true);
    expect(selected.getAttribute('aria-pressed')).toBe('true');
    const emitted = vi.fn();
    fixture.componentInstance.valueChange.subscribe(emitted);
    (fixture.nativeElement.querySelector('[data-date="2026-12-16"]') as HTMLButtonElement).click();
    expect(emitted).toHaveBeenCalledWith('2026-12-16');
  });

  it('limits calendar selection to the allowed date set', async () => {
    await TestBed.configureTestingModule({ imports: [NtumCalendarComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumCalendarComponent);
    fixture.componentRef.setInput('label', 'Available dates');
    fixture.componentRef.setInput('value', '2026-12-14');
    fixture.componentRef.setInput('allowedDates', ['2026-12-14', '2026-12-16']);
    fixture.detectChanges();
    const excluded = fixture.nativeElement.querySelector(
      '[data-date="2026-12-15"]',
    ) as HTMLButtonElement;
    const included = fixture.nativeElement.querySelector(
      '[data-date="2026-12-16"]',
    ) as HTMLButtonElement;
    expect(excluded.disabled).toBe(true);
    expect(included.disabled).toBe(false);
    const emitted = vi.fn();
    fixture.componentInstance.valueChange.subscribe(emitted);
    included.click();
    expect(emitted).toHaveBeenCalledWith('2026-12-16');
  });
});
