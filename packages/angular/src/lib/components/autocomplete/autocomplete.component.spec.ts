import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumAutocompleteComponent } from './autocomplete.component';

@Component({
  imports: [NtumAutocompleteComponent, ReactiveFormsModule],
  template: `<ntum-autocomplete
    label="Framework"
    [formControl]="framework"
    [options]="options"
    [required]="true"
    [error]="error"
  />`,
})
class TestHost {
  public readonly framework = new FormControl('', { nonNullable: true });
  public readonly options = ['Angular', 'React', 'Vue'];
  public error: string | null = null;
}

describe('NtumAutocompleteComponent', () => {
  it('filters suggestions and selects one with the keyboard', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const control = fixture.componentInstance.framework;
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Framework *');
    expect(control.hasError('required')).toBe(true);

    input.value = 'a';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(control.value).toBe('a');
    expect(fixture.nativeElement.querySelectorAll('[role="option"]').length).toBe(2);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    const firstOption = fixture.nativeElement.querySelector('[role="option"]') as HTMLElement;
    expect(input.getAttribute('aria-activedescendant')).toBe(firstOption.id);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(control.value).toBe('Angular');
    expect(input.value).toBe('Angular');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    input.dispatchEvent(new Event('blur'));
    expect(control.touched).toBe(true);
    control.disable();
    expect(input.disabled).toBe(true);
  });

  it('supports arrow keys, escape and linked errors', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Choose a framework';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toBe(`${input.id}-option-1`);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });
});
