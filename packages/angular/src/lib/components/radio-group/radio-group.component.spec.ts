import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumRadioGroupComponent, NtumRadioOption } from './radio-group.component';
import { NtumRadioComponent } from './radio.component';

@Component({
  imports: [NtumRadioGroupComponent, ReactiveFormsModule],
  template: `<ntum-radio-group
    label="Delivery method"
    [options]="options"
    [formControl]="method"
    [required]="true"
    [error]="error"
  />`,
})
class TestHost {
  public readonly method = new FormControl('', { nonNullable: true });
  public readonly options: NtumRadioOption[] = [
    { value: 'pickup', label: 'Pickup' },
    { value: 'courier', label: 'Courier', disabled: true },
  ];
  public error: string | null = null;
}

@Component({
  imports: [NtumRadioGroupComponent, NtumRadioComponent, ReactiveFormsModule],
  template: `
    <ntum-radio-group label="Priority" [formControl]="priority" [required]="true">
      <ntum-radio [value]="1">Normal</ntum-radio>
      <ntum-radio [value]="2">Urgent</ntum-radio>
      <ntum-radio [value]="3" label="Hidden priority" [iconOnly]="true" />
    </ntum-radio-group>
  `,
})
class ProjectedHost {
  public readonly priority = new FormControl<unknown>(1);
}

describe('NtumRadioGroupComponent', () => {
  it('uses native grouped radios with typed form values and required validation', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const fieldset = fixture.nativeElement.querySelector('fieldset') as HTMLFieldSetElement;
    const radios = Array.from(fieldset.querySelectorAll('input')) as HTMLInputElement[];
    expect(fieldset.querySelector('legend')?.textContent?.trim()).toBe('Delivery method *');
    expect(radios).toHaveLength(2);
    expect(radios[0]?.name).toBe(radios[1]?.name);
    expect(radios[1]?.disabled).toBe(true);
    expect(fixture.componentInstance.method.hasError('required')).toBe(true);

    radios[0]!.checked = true;
    radios[0]!.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.method.value).toBe('pickup');
    fixture.componentInstance.method.setValue('');
    expect(radios[0]?.checked).toBe(false);
    radios[0]!.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.method.touched).toBe(true);
    fixture.componentInstance.method.disable();
    expect(fieldset.disabled).toBe(true);
  });

  it('selects an initial nonempty value and links a visible error', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.method.setValue('pickup');
    fixture.componentInstance.error = 'Choose a method';
    fixture.detectChanges();
    const fieldset = fixture.nativeElement.querySelector('fieldset') as HTMLFieldSetElement;
    const radio = fieldset.querySelector('input') as HTMLInputElement;
    const error = fieldset.querySelector('[role="alert"]') as HTMLElement;
    expect(radio.checked).toBe(true);
    expect(fieldset.getAttribute('aria-invalid')).toBe('true');
    expect(fieldset.getAttribute('aria-describedby')).toBe(error.id);
  });

  it('supports projected typed values, accessible icon-only choices and disabled state', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const fieldset = fixture.nativeElement.querySelector('fieldset') as HTMLFieldSetElement;
    const radios = fieldset.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    expect(radios).toHaveLength(3);
    expect(radios[0]?.checked).toBe(true);
    expect(radios[0]?.name).toBe(radios[1]?.name);
    expect(radios[2]?.getAttribute('aria-label')).toBe('Hidden priority');
    expect(radios[1]?.labels?.[0]?.textContent?.trim()).toBe('Urgent');

    radios[1]!.checked = true;
    radios[1]!.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.priority.value).toBe(2);
    fixture.componentInstance.priority.setValue(3);
    expect(radios[1]?.checked).toBe(false);
    expect(radios[2]?.checked).toBe(true);
    radios[2]!.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.priority.touched).toBe(true);
    fixture.componentInstance.priority.disable();
    expect(fieldset.disabled).toBe(true);
    expect(radios[0]?.disabled).toBe(true);
  });
});
