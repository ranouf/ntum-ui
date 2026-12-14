import { TestBed } from '@angular/core/testing';
import { NtumDateRangeComponent } from './date-range.component';

describe('NtumDateRangeComponent', () => {
  it('reports an invalid interval and emits a corrected end date', async () => {
    await TestBed.configureTestingModule({ imports: [NtumDateRangeComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumDateRangeComponent);
    fixture.componentRef.setInput('label', 'Report period');
    fixture.componentRef.setInput('value', { start: '2026-12-20', end: '2026-12-10' });
    fixture.detectChanges();
    const fieldset = fixture.nativeElement.querySelector('fieldset') as HTMLFieldSetElement;
    expect(fieldset.querySelector('legend')?.textContent).toBe('Report period');
    expect(fieldset.querySelector('[role="alert"]')?.textContent).toContain('End date');
    const emitted = vi.fn();
    fixture.componentInstance.valueChange.subscribe(emitted);
    const end = fieldset.querySelectorAll('input')[1];
    end.value = '2026-12-22';
    end.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(emitted).toHaveBeenCalledWith({ start: '2026-12-20', end: '2026-12-22' });
    expect(fieldset.querySelector('[role="alert"]')).toBeNull();
  });
});
