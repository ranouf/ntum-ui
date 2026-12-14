import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumInputComponent } from './input.component';

@Component({
  imports: [NtumInputComponent, ReactiveFormsModule],
  template: `<ntum-input label="Name" [formControl]="name" [required]="true" [error]="error" />`,
})
class TestHost {
  public readonly name = new FormControl('', { nonNullable: true });
  public error: string | null = null;
}

describe('NtumInputComponent', () => {
  it('connects value, touched, disabled and required validation to a typed FormControl', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('aria-label')).toBeNull();
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Name *');
    expect(fixture.componentInstance.name.hasError('required')).toBe(true);

    input.value = 'Ada';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.name.value).toBe('Ada');
    expect(fixture.componentInstance.name.valid).toBe(true);
    fixture.componentInstance.name.setValue('');
    expect(input.value).toBe('');
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.name.touched).toBe(true);

    fixture.componentInstance.name.setValue('Grace');
    fixture.detectChanges();
    expect(input.value).toBe('Grace');
    fixture.componentInstance.name.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
  });

  it('links visible error text to the native input', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Enter a name';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
    expect(error.textContent).toBe('Enter a name');
  });
});
