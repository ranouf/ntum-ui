import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  forwardRef,
  inject,
  Input,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';

let nextAutocompleteId = 0;

/** A free-text combobox with suggestions from a list of unique strings. */
@Component({
  selector: 'ntum-autocomplete',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumAutocompleteComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumAutocompleteComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-autocomplete-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <input
        #nativeInput
        [id]="id"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        [attr.aria-expanded]="expanded"
        [attr.aria-controls]="expanded ? listId : null"
        [attr.aria-activedescendant]="expanded ? activeOptionId : null"
        [attr.aria-invalid]="error ? 'true' : null"
        [attr.aria-describedby]="error ? errorId : null"
        [value]="value"
        [placeholder]="placeholder"
        [required]="required"
        [disabled]="disabled"
        (input)="handleInput($event)"
        (focus)="openOptions()"
        (keydown)="handleKeydown($event)"
        (blur)="handleBlur()"
      />
      @if (expanded) {
        <div
          class="ntum-autocomplete-list"
          [id]="listId"
          role="listbox"
          [attr.aria-label]="label + ' suggestions'"
        >
          @for (option of filteredOptions; track $index; let index = $index) {
            <button
              type="button"
              role="option"
              [id]="optionId(index)"
              [attr.aria-selected]="index === activeIndex"
              (mousedown)="holdFocus($event)"
              (click)="choose(option)"
            >
              {{ option }}
            </button>
          }
        </div>
      }
      @if (error) {
        <p class="ntum-autocomplete-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-autocomplete-field {
      position: relative;
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-autocomplete-field label {
      font-weight: 600;
    }
    .ntum-autocomplete-field input {
      box-sizing: border-box;
      width: 100%;
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-autocomplete-field input:focus-visible,
    .ntum-autocomplete-list button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-autocomplete-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-autocomplete-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-autocomplete-list {
      position: absolute;
      z-index: 10;
      top: 100%;
      right: 0;
      left: 0;
      max-height: 12rem;
      overflow: auto;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      box-shadow: var(--ntum-shadow);
    }
    .ntum-autocomplete-list button {
      display: block;
      width: 100%;
      padding: var(--ntum-space-2) var(--ntum-space-3);
      border: 0;
      background: transparent;
      color: var(--ntum-foreground);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .ntum-autocomplete-list button:hover,
    .ntum-autocomplete-list button[aria-selected='true'] {
      background: var(--ntum-surface);
    }
    .ntum-autocomplete-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumAutocompleteComponent implements ControlValueAccessor, Validator {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-autocomplete-${++nextAutocompleteId}`;
  @Input() public placeholder = '';
  @Input() public options: readonly string[] = [];
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }

  protected value = '';
  protected open = false;
  protected activeIndex = 0;
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get filteredOptions(): readonly string[] {
    const query = this.value.toLocaleLowerCase();
    return this.options.filter((option) => option.toLocaleLowerCase().includes(query));
  }
  protected get expanded(): boolean {
    return this.open && this.filteredOptions.length > 0;
  }
  protected get listId(): string {
    return `${this.id}-list`;
  }
  protected get errorId(): string {
    return `${this.id}-error`;
  }
  protected get activeOptionId(): string {
    return this.optionId(this.activeIndex);
  }
  protected optionId(index: number): string {
    return `${this.id}-option-${index}`;
  }

  public writeValue(value: string | null): void {
    this.value = value ?? '';
    if (this.nativeInput) this.nativeInput.nativeElement.value = this.value;
    this.changeDetector.markForCheck();
  }
  public registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  public setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) this.open = false;
    if (this.nativeInput) this.nativeInput.nativeElement.disabled = disabled;
    this.changeDetector.markForCheck();
  }
  public validate(control: AbstractControl): ValidationErrors | null {
    return this.required && !control.value ? { required: true } : null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.activeIndex = 0;
    this.open = true;
    this.onChange(this.value);
  }
  protected openOptions(): void {
    if (!this.disabled) this.open = true;
  }
  protected handleBlur(): void {
    this.open = false;
    this.onTouched();
  }
  protected handleKeydown(event: KeyboardEvent): void {
    const options = this.filteredOptions;
    if (event.key === 'Escape') {
      this.open = false;
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (options.length === 0) return;
      event.preventDefault();
      if (!this.open) {
        this.open = true;
        this.activeIndex = event.key === 'ArrowDown' ? 0 : options.length - 1;
      } else
        this.activeIndex =
          (this.activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + options.length) %
          options.length;
      return;
    }
    if (event.key === 'Enter' && this.expanded) {
      event.preventDefault();
      this.choose(options[this.activeIndex]);
    }
  }
  protected holdFocus(event: MouseEvent): void {
    event.preventDefault();
  }
  protected choose(option: string): void {
    this.value = option;
    this.onChange(option);
    this.open = false;
    if (this.nativeInput) this.nativeInput.nativeElement.value = option;
  }
}
