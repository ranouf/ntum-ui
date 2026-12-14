import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumTextInputComponent } from './text-input.component';

@Component({
  imports: [NtumTextInputComponent, ReactiveFormsModule],
  template: `<ntum-text-input
    label="Project code"
    [formControl]="code"
    [required]="true"
    [minLength]="3"
    [maxLength]="8"
    [error]="error"
  />`,
})
class TestHost {
  public readonly code = new FormControl('', { nonNullable: true });
  public error: string | null = null;
}

describe('NtumTextInputComponent', () => {
  it('connects native text input and length validation to a typed form', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('text');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Project code *');
    expect(fixture.componentInstance.code.hasError('required')).toBe(true);

    input.value = 'ab';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.code.hasError('minlength')).toBe(true);
    input.value = 'project';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.code.value).toBe('project');
    expect(fixture.componentInstance.code.valid).toBe(true);
    fixture.componentInstance.code.setValue('toolongcode');
    expect(fixture.componentInstance.code.hasError('maxlength')).toBe(true);
    fixture.componentInstance.code.setValue('');
    expect(input.value).toBe('');
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.code.touched).toBe(true);
    fixture.componentInstance.code.disable();
    expect(input.disabled).toBe(true);
  });

  it('links a visible error to the native input', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Enter 3 to 8 letters';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });
});
