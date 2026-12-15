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
    name="project-notes"
    autocomplete="off"
    [readOnly]="readOnly"
    [maxLength]="maxLength"
  />`,
})
class TestHost {
  public readonly notes = new FormControl('', { nonNullable: true });
  public error: string | null = null;
  public readOnly = false;
  public maxLength: number | null = null;
}

@Component({
  imports: [NtumTextareaComponent, ReactiveFormsModule],
  template: `<ntum-textarea
    label="Rich notes"
    [formControl]="notes"
    [enableRichContent]="true"
    [required]="true"
    [maxLength]="20"
  />`,
})
class RichHost {
  public readonly notes = new FormControl('<p>Hello</p>', { nonNullable: true });
}

describe('NtumTextareaComponent', () => {
  it('connects a native multiline field to a typed form', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.labels?.[0]?.textContent?.trim()).toBe('Notes *');
    expect(textarea.name).toBe('project-notes');
    expect(textarea.autocomplete).toBe('off');
    expect(fixture.componentInstance.notes.hasError('required')).toBe(true);

    textarea.value = '  A longer note  ';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.notes.value).toBe('  A longer note  ');
    expect(fixture.componentInstance.notes.valid).toBe(true);
    textarea.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.notes.value).toBe('A longer note');
    expect(textarea.value).toBe('A longer note');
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

  it('honors readonly and maximum length for a native textarea', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.readOnly = true;
    fixture.componentInstance.maxLength = 5;
    fixture.componentInstance.notes.setValue('Longer note');
    fixture.detectChanges();
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.readOnly).toBe(true);
    expect(textarea.maxLength).toBe(5);
    expect(fixture.componentInstance.notes.hasError('maxlength')).toBe(true);
  });

  it('renders the rich editor toolbar with an accessible form field', async () => {
    await TestBed.configureTestingModule({ imports: [RichHost] }).compileComponents();
    const fixture = TestBed.createComponent(RichHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const editor = fixture.nativeElement.querySelector('[contenteditable="true"]') as HTMLElement;
    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    expect(editor).not.toBeNull();
    expect(editor.getAttribute('aria-labelledby')).toBe(label.id);
    expect(editor.innerHTML).toContain('Hello');
    expect(fixture.nativeElement.querySelector('ngx-editor-menu')).not.toBeNull();
    fixture.componentInstance.notes.setValue('<p><br></p>');
    expect(fixture.componentInstance.notes.hasError('required')).toBe(true);
    fixture.componentInstance.notes.setValue('<p>More than twenty characters here</p>');
    expect(fixture.componentInstance.notes.hasError('maxlength')).toBe(true);
  });
});
