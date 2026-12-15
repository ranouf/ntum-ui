import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  forwardRef,
  inject,
  Input,
  OnChanges,
  SimpleChanges,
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

let nextTextInputId = 0;

/** A native single-line text field with length validation. */
@Component({
  selector: 'ntum-text-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumTextInputComponent),
      multi: true,
    },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumTextInputComponent), multi: true },
  ],
  template: `
    <div class="ntum-text-input-field">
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
        [value]="value"
        [placeholder]="placeholder"
        [attr.autocomplete]="autocomplete"
        [attr.name]="name"
        [attr.minlength]="minLength"
        [attr.maxlength]="maxLength"
        [attr.data-variant]="variant"
        [required]="required"
        [disabled]="disabled"
        [readOnly]="readOnly"
        [attr.aria-invalid]="error ? 'true' : null"
        [attr.aria-describedby]="error ? errorId : null"
        (input)="handleInput($event)"
        (blur)="handleBlur()"
      />
      @if (error) {
        <p class="ntum-text-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-text-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-text-input-field label {
      font-weight: 600;
    }
    .ntum-text-input-field input {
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
    .ntum-text-input-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-text-input-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-text-input-field input:read-only {
      cursor: default;
    }
    .ntum-text-input-field input[data-variant='chat'] {
      min-height: var(--ntum-control-height-small);
      border-radius: 9999px;
      background: var(--ntum-surface);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-text-input-field input[data-variant='value'] {
      font-weight: 700;
    }
    .ntum-text-input-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-text-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumTextInputComponent implements ControlValueAccessor, Validator, OnChanges {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-text-input-${++nextTextInputId}`;
  @Input() public placeholder = '';
  @Input() public autocomplete: string | null = null;
  @Input() public name: string | null = null;
  @Input() public variant: 'default' | 'chat' | 'value' = 'default';
  @Input({ transform: booleanAttribute }) public readOnly = false;
  @Input({ transform: booleanAttribute }) public trimOnBlur = true;
  @Input() public minLength: number | null = null;
  @Input() public maxLength: number | null = null;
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
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['minLength'] || changes['maxLength']) this.onValidatorChange();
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
    const value = (control.value ?? '') as string;
    if (this.required && value === '') return { required: true };
    if (value === '') return null;
    if (this.minLength !== null && value.length < this.minLength) {
      return { minlength: { requiredLength: this.minLength, actualLength: value.length } };
    }
    if (this.maxLength !== null && value.length > this.maxLength) {
      return { maxlength: { requiredLength: this.maxLength, actualLength: value.length } };
    }
    return null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
  }
  protected handleBlur(): void {
    if (this.trimOnBlur && !this.readOnly && !this.disabled) {
      const trimmed = this.value.trim();
      if (trimmed !== this.value) {
        this.value = trimmed;
        if (this.nativeInput) this.nativeInput.nativeElement.value = trimmed;
        this.onChange(trimmed);
      }
    }
    this.onTouched();
  }
}
