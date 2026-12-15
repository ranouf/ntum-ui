import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumSearchInputComponent } from './search-input.component';

@Component({
  imports: [NtumSearchInputComponent, ReactiveFormsModule],
  template: `<ntum-search-input
    label="Search projects"
    [formControl]="query"
    [required]="true"
    [error]="error"
    [readOnly]="readOnly"
    name="project-search"
    autocomplete="off"
    (submitted)="lastSubmitted = $event"
    (debouncedChange)="lastDebounced = $event"
  />`,
})
class TestHost {
  public readonly query = new FormControl('', { nonNullable: true });
  public error: string | null = null;
  public readOnly = false;
  public lastSubmitted: string | null = null;
  public lastDebounced: string | null = null;
}

describe('NtumSearchInputComponent', () => {
  it('submits on Enter and clears the typed form value with a named button', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('search');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Search projects *');
    expect(fixture.componentInstance.query.hasError('required')).toBe(true);
    expect(input.name).toBe('project-search');
    expect(input.autocomplete).toBe('off');
    expect(fixture.nativeElement.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();

    input.value = 'Angular';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.query.value).toBe('Angular');
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Clear search');
    expect(button.querySelector('svg')).not.toBeNull();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(fixture.componentInstance.lastSubmitted).toBe('Angular');
    button.click();
    expect(fixture.componentInstance.query.value).toBe('');
    expect(input.value).toBe('');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    fixture.componentInstance.query.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('debounces changes, trims on blur and cancels pending changes on a programmatic write', async () => {
    vi.useFakeTimers();
    try {
      await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
      const fixture = TestBed.createComponent(TestHost);
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      input.value = '  Ang';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      vi.advanceTimersByTime(100);
      input.value = '  Angular  ';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      expect(input.value).toBe('Angular');
      expect(fixture.componentInstance.query.value).toBe('Angular');
      vi.advanceTimersByTime(249);
      expect(fixture.componentInstance.lastDebounced).toBeNull();
      vi.advanceTimersByTime(1);
      expect(fixture.componentInstance.lastDebounced).toBe('Angular');

      input.value = 'pending';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.componentInstance.query.setValue('external');
      fixture.detectChanges();
      vi.advanceTimersByTime(250);
      expect(fixture.componentInstance.lastDebounced).toBe('Angular');
      expect(input.value).toBe('external');

      const readOnlyFixture = TestBed.createComponent(TestHost);
      readOnlyFixture.componentInstance.readOnly = true;
      readOnlyFixture.componentInstance.query.setValue('locked');
      readOnlyFixture.detectChanges();
      const readOnlyInput = readOnlyFixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;
      expect(readOnlyInput.readOnly).toBe(true);
      expect(readOnlyFixture.nativeElement.querySelector('button')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('links a visible error to the native search field', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Enter a query';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });
});
