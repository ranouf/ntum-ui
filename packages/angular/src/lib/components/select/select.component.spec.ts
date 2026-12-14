import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumSelectComponent, NtumSelectOption } from './select.component';

@Component({
  imports: [NtumSelectComponent, ReactiveFormsModule],
  template: `<ntum-select
    label="Region"
    [options]="options"
    [formControl]="region"
    [required]="true"
    [error]="error"
  />`,
})
class TestHost {
  public readonly region = new FormControl('', { nonNullable: true });
  public readonly options: NtumSelectOption[] = [
    { value: 'north', label: 'North' },
    { value: 'south', label: 'South', disabled: true },
  ];
  public error: string | null = null;
}

describe('NtumSelectComponent', () => {
  it('selects an initial nonempty form value after options render', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.region.setValue('north');
    fixture.detectChanges();
    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    expect(select.value).toBe('north');
  });

  it('binds native select changes and required validation to a typed form', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    expect(select.labels?.[0]?.textContent?.trim()).toBe('Region *');
    expect(select.options.length).toBe(3);
    expect(select.options[2]?.disabled).toBe(true);
    expect(fixture.componentInstance.region.hasError('required')).toBe(true);

    select.value = 'north';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.region.value).toBe('north');
    expect(fixture.componentInstance.region.valid).toBe(true);
    fixture.componentInstance.region.setValue('');
    expect(select.value).toBe('');
    select.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.region.touched).toBe(true);
    fixture.componentInstance.region.disable();
    expect(select.disabled).toBe(true);
  });

  it('links a visible error to the select', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Choose a region';
    fixture.detectChanges();
    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(select.getAttribute('aria-describedby')).toBe(error.id);
  });
});
