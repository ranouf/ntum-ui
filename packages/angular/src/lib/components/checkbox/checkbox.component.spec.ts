import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumCheckboxComponent } from './checkbox.component';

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
});
