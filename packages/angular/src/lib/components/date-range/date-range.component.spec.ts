import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumDateRangeComponent, NtumDateRangeValue } from './date-range.component';

@Component({
  standalone: true,
  imports: [NtumDateRangeComponent, ReactiveFormsModule],
  template: '<ntum-date-range label="Report period" [formControl]="range" />',
})
class TestHost {
  public range = new FormControl<NtumDateRangeValue>({ start: '', end: '' }, { nonNullable: true });
}

describe('NtumDateRangeComponent', () => {
  it('preserves two-way values and validates an invalid interval', async () => {
    await TestBed.configureTestingModule({ imports: [NtumDateRangeComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumDateRangeComponent);
    fixture.componentRef.setInput('label', 'Report period');
    fixture.componentRef.setInput('value', { start: '2026-12-20', end: '2026-12-10' });
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('End date');
    expect(host.querySelector('.ntum-date-range-picker-trigger')?.textContent).toContain('Dec 20');
    const emitted = vi.fn();
    fixture.componentInstance.valueChange.subscribe(emitted);
    (
      host.querySelector(
        '.ntum-date-range-presets ntum-button:last-child button',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(emitted).toHaveBeenCalledWith({
      start: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      end: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    });
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });

  it('updates a reactive form when a calendar range is applied', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    (host.querySelector('.ntum-date-range-picker-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    (host.querySelector('[data-date="2026-12-10"]') as HTMLButtonElement)?.click();
    fixture.detectChanges();
    const firstDay = host.querySelector('[data-date]') as HTMLButtonElement;
    expect(firstDay).not.toBeNull();
    firstDay.click();
    fixture.detectChanges();
    const secondDay = host.querySelectorAll('[data-date]')[1] as HTMLButtonElement;
    secondDay.click();
    fixture.detectChanges();
    (
      host.querySelector(
        '.ntum-date-range-picker-actions ntum-button:last-child button',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.range.value?.start).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(fixture.componentInstance.range.value?.end).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('accepts Date inputs and emits Date outputs for filter usage', async () => {
    await TestBed.configureTestingModule({ imports: [NtumDateRangeComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumDateRangeComponent);
    fixture.componentRef.setInput('label', 'Created');
    fixture.componentRef.setInput('variant', 'filter');
    fixture.componentRef.setInput('fullWidth', true);
    fixture.componentRef.setInput('from', new Date(2026, 11, 10));
    fixture.componentRef.setInput('to', new Date(2026, 11, 12));
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.ntum-date-range-picker-trigger')?.classList).toContain('is-filter');
    expect(fixture.componentInstance.value).toEqual({ start: '2026-12-10', end: '2026-12-12' });
    const rangeChange = vi.fn();
    fixture.componentInstance.rangeChange.subscribe(rangeChange);
    (
      host.querySelector(
        '.ntum-date-range-presets ntum-button:first-child button',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    const range = rangeChange.mock.lastCall?.[0];
    expect(range.from).toBeInstanceOf(Date);
    expect(range.to).toBeInstanceOf(Date);
  });
});
