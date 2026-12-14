import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  inject,
  Input,
  Output,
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

let nextSearchInputId = 0;

/** A native search field with a clear action and Enter submission event. */
@Component({
  selector: 'ntum-search-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumSearchInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumSearchInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-search-input-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-search-input-control">
        <input
          #nativeInput
          [id]="id"
          type="search"
          [value]="value"
          [placeholder]="placeholder"
          [required]="required"
          [disabled]="disabled"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (input)="handleInput($event)"
          (keydown.enter)="submit()"
          (blur)="onTouched()"
        />
        <button
          type="button"
          aria-label="Clear search"
          [disabled]="disabled || value === ''"
          (click)="clear()"
        >
          Clear
        </button>
      </div>
      @if (error) {
        <p class="ntum-search-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-search-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-search-input-field label {
      font-weight: 600;
    }
    .ntum-search-input-control {
      display: flex;
      align-items: stretch;
    }
    .ntum-search-input-control input {
      box-sizing: border-box;
      flex: 1;
      min-width: 0;
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius) 0 0 var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-search-input-control button {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-left: 0;
      border-radius: 0 var(--ntum-radius) var(--ntum-radius) 0;
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-search-input-control :is(input, button):focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-search-input-control :is(input, button):disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-search-input-control input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-search-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumSearchInputComponent implements ControlValueAccessor, Validator {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-search-input-${++nextSearchInputId}`;
  @Input() public placeholder = '';
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }
  @Output() public readonly submitted = new EventEmitter<string>();

  protected value = '';
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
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
    if (this.nativeInput) this.nativeInput.nativeElement.disabled = disabled;
    this.changeDetector.markForCheck();
  }
  public validate(control: AbstractControl): ValidationErrors | null {
    return this.required && (control.value === null || control.value === '')
      ? { required: true }
      : null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
  }
  protected submit(): void {
    this.submitted.emit(this.value);
  }
  protected clear(): void {
    this.value = '';
    this.onChange(this.value);
    if (this.nativeInput) {
      this.nativeInput.nativeElement.value = '';
      this.nativeInput.nativeElement.focus();
    }
    this.changeDetector.markForCheck();
  }
}
