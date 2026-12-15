import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumFileUploadComponent } from './file-upload.component';

@Component({
  imports: [NtumFileUploadComponent, ReactiveFormsModule],
  template: `<ntum-file-upload
    label="Attachments"
    [formControl]="files"
    [required]="true"
    [multiple]="true"
    [maxFiles]="2"
    [maxSizeBytes]="10"
    [error]="error"
  />`,
})
class TestHost {
  public readonly files = new FormControl<readonly File[]>([], { nonNullable: true });
  public error: string | null = null;
}

describe('NtumFileUploadComponent', () => {
  it('maps native file selection to a typed File array and supports clearing', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const control = fixture.componentInstance.files;
    expect(input.type).toBe('file');
    expect(input.multiple).toBe(true);
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Attachments *');
    expect(control.hasError('required')).toBe(true);
    const file = new File(['hello'], 'hello.txt', { type: 'text/plain' });
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(control.value).toEqual([file]);
    expect(control.valid).toBe(true);
    expect(fixture.nativeElement.querySelector('li')?.textContent).toBe('hello.txt');
    const clear = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(clear.classList.contains('ntum-button--outline')).toBe(true);
    expect(clear.querySelector('svg')).not.toBeNull();
    clear.click();
    fixture.detectChanges();
    expect(control.value).toEqual([]);
    expect(control.touched).toBe(true);
    expect(control.hasError('required')).toBe(true);
    control.disable();
    expect(input.disabled).toBe(true);
  });

  it('validates file count and size and links visible error text', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Choose smaller files';
    fixture.detectChanges();
    const control = fixture.componentInstance.files;
    const small = new File(['a'], 'a.txt');
    const large = new File(['a'.repeat(11)], 'large.txt');
    control.setValue([small, small, small]);
    expect(control.hasError('maxFiles')).toBe(true);
    control.setValue([large]);
    expect(control.hasError('maxSizeBytes')).toBe(true);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });
});
