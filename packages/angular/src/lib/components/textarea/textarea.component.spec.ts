import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumTextareaComponent } from './textarea.component';

@Component({
  imports: [NtumTextareaComponent, ReactiveFormsModule],
  template: `<ntum-textarea
    label="Notes"
    [formControl]="notes"
    [required]="true"
    [error]="error"
  />`,
})
class TestHost {
  public readonly notes = new FormControl('', { nonNullable: true });
  public error: string | null = null;
}

describe('NtumTextareaComponent', () => {
  it('connects a native multiline field to a typed form', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.labels?.[0]?.textContent?.trim()).toBe('Notes *');
    expect(fixture.componentInstance.notes.hasError('required')).toBe(true);

    textarea.value = 'A longer note';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.notes.value).toBe('A longer note');
    expect(fixture.componentInstance.notes.valid).toBe(true);
    fixture.componentInstance.notes.setValue('');
    expect(textarea.value).toBe('');
    textarea.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.notes.touched).toBe(true);

    fixture.componentInstance.notes.setValue('Updated');
    fixture.detectChanges();
    expect(textarea.value).toBe('Updated');
    fixture.componentInstance.notes.disable();
    fixture.detectChanges();
    expect(textarea.disabled).toBe(true);
  });

  it('links visible errors to the textarea', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Enter notes';
    fixture.detectChanges();
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    expect(textarea.getAttribute('aria-describedby')).toBe(error.id);
  });
});
