import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumCheckboxComponent } from './checkbox.component';
import { NtumCheckboxGroupComponent } from './checkbox-group.component';

@Component({
  imports: [NtumCheckboxComponent, ReactiveFormsModule],
  template: `<ntum-checkbox
    label="Accept terms"
    [formControl]="accepted"
    [required]="true"
    [error]="error"
  />`,
})
class TestHost {
  public readonly accepted = new FormControl(false, { nonNullable: true });
  public error: string | null = null;
}

@Component({
  imports: [NtumCheckboxComponent, ReactiveFormsModule],
  template: `
    <ntum-checkbox
      label="Select all rows"
      [formControl]="selected"
      [indeterminate]="partial"
      [iconOnly]="true"
      [invalid]="invalid"
      (checkedChange)="lastChange = $event"
      (blurred)="blurCount = blurCount + 1"
    />
    <ntum-checkbox
      label="Include approved"
      [checked]="approved"
      (checkedChange)="approved = $event"
    >
      Include approved rows
    </ntum-checkbox>
  `,
})
class ReferenceHost {
  public readonly selected = new FormControl(false, { nonNullable: true });
  public partial = true;
  public invalid = true;
  public lastChange: boolean | null = null;
  public blurCount = 0;
  public approved = false;
}

@Component({
  imports: [NtumCheckboxComponent, NtumCheckboxGroupComponent, ReactiveFormsModule],
  template: `
    <ntum-checkbox-group label="Teams" [formControl]="teams">
      <ntum-checkbox label="North" [value]="1" />
      <ntum-checkbox label="South" [value]="2" />
    </ntum-checkbox-group>
  `,
})
class GroupHost {
  public readonly teams = new FormControl<unknown[]>([1], { nonNullable: true });
}

describe('NtumCheckboxComponent', () => {
  it('connects native checkbox state and required validation to a boolean form control', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const checkbox = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(checkbox.type).toBe('checkbox');
    expect(checkbox.labels?.[0]?.textContent?.trim()).toBe('Accept terms *');
    expect(fixture.componentInstance.accepted.hasError('required')).toBe(true);

    checkbox.checked = true;
    checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.accepted.value).toBe(true);
    expect(fixture.componentInstance.accepted.valid).toBe(true);
    checkbox.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.accepted.touched).toBe(true);

    fixture.componentInstance.accepted.setValue(false);
    fixture.detectChanges();
    expect(checkbox.checked).toBe(false);
    fixture.componentInstance.accepted.disable();
    fixture.detectChanges();
    expect(checkbox.disabled).toBe(true);
  });

  it('links visible errors to the native checkbox', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Accept the terms';
    fixture.detectChanges();
    const checkbox = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(checkbox.getAttribute('aria-invalid')).toBe('true');
    expect(checkbox.getAttribute('aria-describedby')).toBe(error.id);
  });

  it('supports projected labels, partial selection and an accessible icon-only control', async () => {
    await TestBed.configureTestingModule({ imports: [ReferenceHost] }).compileComponents();
    const fixture = TestBed.createComponent(ReferenceHost);
    fixture.detectChanges();
    const inputs = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    const iconOnly = inputs[0]!;
    const projected = inputs[1]!;
    expect(iconOnly.indeterminate).toBe(true);
    expect(iconOnly.getAttribute('aria-label')).toBe('Select all rows');
    expect(iconOnly.getAttribute('aria-invalid')).toBe('true');
    expect(projected.labels?.[0]?.textContent?.trim()).toBe('Include approved rows');

    iconOnly.checked = true;
    iconOnly.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected.value).toBe(true);
    expect(fixture.componentInstance.lastChange).toBe(true);
    expect(iconOnly.indeterminate).toBe(false);
    iconOnly.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.blurCount).toBe(1);

    projected.checked = true;
    projected.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.approved).toBe(true);
  });

  it('supports projected multi-selection with typed values and disabled form state', async () => {
    await TestBed.configureTestingModule({ imports: [GroupHost] }).compileComponents();
    const fixture = TestBed.createComponent(GroupHost);
    fixture.detectChanges();
    const fieldset = fixture.nativeElement.querySelector('fieldset') as HTMLFieldSetElement;
    const inputs = fieldset.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    expect(fieldset.querySelector('legend')?.textContent).toBe('Teams');
    expect(inputs[0]?.checked).toBe(true);
    expect(inputs[1]?.checked).toBe(false);

    inputs[1]!.checked = true;
    inputs[1]!.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.teams.value).toEqual([1, 2]);
    inputs[0]!.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.teams.touched).toBe(true);
    fixture.componentInstance.teams.setValue([2]);
    expect(inputs[0]?.checked).toBe(false);
    expect(inputs[1]?.checked).toBe(true);
    fixture.componentInstance.teams.disable();
    expect(fieldset.disabled).toBe(true);
    expect(inputs[0]?.disabled).toBe(true);
  });
});
