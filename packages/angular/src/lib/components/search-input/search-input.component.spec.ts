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
    (submitted)="lastSubmitted = $event"
  />`,
})
class TestHost {
  public readonly query = new FormControl('', { nonNullable: true });
  public error: string | null = null;
  public lastSubmitted: string | null = null;
}

describe('NtumSearchInputComponent', () => {
  it('submits on Enter and clears the typed form value with a named button', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(input.type).toBe('search');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Search projects *');
    expect(fixture.componentInstance.query.hasError('required')).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Clear search');
    expect(button.disabled).toBe(true);

    input.value = 'Angular';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.query.value).toBe('Angular');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(fixture.componentInstance.lastSubmitted).toBe('Angular');
    button.click();
    expect(fixture.componentInstance.query.value).toBe('');
    expect(input.value).toBe('');
    fixture.componentInstance.query.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
    expect(button.disabled).toBe(true);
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
