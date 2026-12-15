import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumFieldValueComponent } from './field-value.component';

@Component({
  imports: [NtumFieldValueComponent],
  template: `
    <ntum-field-value value="ada@example.com" variant="email" />
    <ntum-field-value value="5145550199" variant="phone" />
    <ntum-field-value value="2026-06-15" variant="date" locale="en-US" />
    <ntum-field-value value="Ada" variant="emphasis" />
  `,
})
class ReferenceHost {}

describe('NtumFieldValueComponent', () => {
  it('pairs a label with a value and supplies an empty fallback', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumFieldValueComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumFieldValueComponent);
    fixture.componentRef.setInput('label', 'Owner');
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('dt') as HTMLElement).textContent).toBe('Owner');
    expect((fixture.nativeElement.querySelector('dd') as HTMLElement).textContent).toBe('—');
    fixture.componentRef.setInput('value', 'Ada');
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('dd') as HTMLElement).textContent).toBe('Ada');
  });

  it('renders standalone email, phone, date and emphasis variants', async () => {
    await TestBed.configureTestingModule({ imports: [ReferenceHost] }).compileComponents();
    const fixture = TestBed.createComponent(ReferenceHost);
    fixture.detectChanges();
    const values = fixture.nativeElement.querySelectorAll(
      'ntum-field-value',
    ) as NodeListOf<HTMLElement>;
    expect(values[0]?.querySelector('dl')).toBeNull();
    expect(values[0]?.querySelector('a')?.getAttribute('href')).toBe('mailto:ada@example.com');
    expect(values[1]?.textContent?.trim()).toBe('514 555-0199');
    expect(values[2]?.textContent?.trim()).toBe('06/15/2026');
    expect(values[3]?.querySelector('[data-variant]')?.getAttribute('data-variant')).toBe(
      'emphasis',
    );
  });
});
