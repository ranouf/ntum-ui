import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  NtumAutocompleteComponent,
  NtumAutocompleteContentComponent,
  NtumAutocompleteEmptyComponent,
  NtumAutocompleteFooterComponent,
  NtumAutocompleteItemComponent,
} from './autocomplete.component';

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

@Component({
  imports: [
    ReactiveFormsModule,
    NtumAutocompleteComponent,
    NtumAutocompleteContentComponent,
    NtumAutocompleteItemComponent,
    NtumAutocompleteEmptyComponent,
    NtumAutocompleteFooterComponent,
  ],
  template: `
    <ntum-autocomplete
      label="Recipient"
      placeholder="Choose recipient"
      [formControl]="recipient"
      (queryChange)="query = $event; queries.push($event)"
    >
      <ntum-autocomplete-content>
        @for (person of filteredPeople; track person.id) {
          <ntum-autocomplete-item
            [value]="person.id"
            [displayValue]="person.name"
            [description]="person.role"
            [disabled]="person.disabled"
          >
            <strong>{{ person.name }}</strong>
          </ntum-autocomplete-item>
        }
      </ntum-autocomplete-content>
      <ntum-autocomplete-empty>No matching people</ntum-autocomplete-empty>
      <ntum-autocomplete-footer>Search more people</ntum-autocomplete-footer>
    </ntum-autocomplete>
    <ntum-autocomplete label="Users" [multiple]="true" [maxItemSelected]="2" [formControl]="users">
      <ntum-autocomplete-content>
        @for (person of people; track person.id) {
          <ntum-autocomplete-item [value]="person.id" [displayValue]="person.name">{{
            person.name
          }}</ntum-autocomplete-item>
        }
      </ntum-autocomplete-content>
    </ntum-autocomplete>
  `,
})
class ProjectedHost {
  public readonly recipient = new FormControl<number | null>(null);
  public readonly users = new FormControl<number[]>([1], { nonNullable: true });
  public readonly queries: string[] = [];
  public query = '';
  public people = [
    { id: 1, name: 'Ada', role: 'Engineer', disabled: false },
    { id: 2, name: 'Grace', role: 'Designer', disabled: false },
    { id: 3, name: 'Linus', role: 'Maintainer', disabled: true },
  ];
  public get filteredPeople(): typeof this.people {
    return this.people.filter((person) =>
      person.name.toLowerCase().includes(this.query.toLowerCase()),
    );
  }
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

  it('renders projected content and selects a typed value with the keyboard', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const control = fixture.nativeElement.querySelector('ntum-autocomplete') as HTMLElement;
    (control.querySelector('.ntum-autocomplete-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    const search = control.querySelector('[role="combobox"]') as HTMLInputElement;
    expect(control.querySelector('[role="listbox"]')).not.toBeNull();
    expect(control.textContent).toContain('Search more people');
    expect(control.querySelectorAll('[role="option"]')).toHaveLength(3);
    expect(control.querySelector('[role="option"] strong')?.textContent).toBe('Ada');
    search.value = 'Gra';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();
    expect(fixture.componentInstance.queries).toEqual(['Gra']);
    expect(control.querySelectorAll('[role="option"]')).toHaveLength(1);
    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.recipient.value).toBe(2);
    expect(
      (control.querySelector('.ntum-autocomplete-trigger') as HTMLButtonElement).textContent,
    ).toContain('Grace');
    expect(control.querySelector('[role="listbox"]')).toBeNull();

    (control.querySelector('.ntum-autocomplete-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    const reopenedSearch = control.querySelector('[role="combobox"]') as HTMLInputElement;
    reopenedSearch.value = 'Nobody';
    reopenedSearch.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();
    expect(control.querySelectorAll('[role="option"]')).toHaveLength(0);
    expect(control.textContent).toContain('No matching people');
    expect(fixture.componentInstance.recipient.value).toBeNull();
  });

  it('keeps multiple selections and enforces the selection limit', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const control = fixture.nativeElement.querySelectorAll('ntum-autocomplete')[1] as HTMLElement;
    (control.querySelector('.ntum-autocomplete-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(
      (control.querySelector('.ntum-autocomplete-trigger') as HTMLButtonElement).textContent,
    ).toContain('1');
    const options = control.querySelectorAll('[role="option"]') as NodeListOf<HTMLButtonElement>;
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    options[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.users.value).toEqual([1, 2]);
    expect(options[2].disabled).toBe(true);
    expect(control.querySelector('[role="listbox"]')).not.toBeNull();
  });
});
