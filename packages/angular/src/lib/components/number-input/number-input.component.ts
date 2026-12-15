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

let nextNumberInputId = 0;

export type NtumNumberInputVariant = 'native' | 'integer' | 'decimal';

/** A numeric field for typed number-or-null reactive form controls. */
@Component({
  selector: 'ntum-number-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumNumberInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumNumberInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-number-input-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <input
        #nativeInput
        [id]="id"
        [type]="variant === 'native' ? 'number' : 'text'"
        [value]="displayValue"
        [attr.inputmode]="
          variant === 'native' ? null : variant === 'integer' ? 'numeric' : 'decimal'
        "
        [attr.pattern]="variant === 'integer' ? '[0-9]*' : null"
        [attr.min]="min"
        [attr.max]="max"
        [attr.step]="step"
        [placeholder]="placeholder"
        [attr.name]="name"
        [attr.autocomplete]="autocomplete"
        [required]="required"
        [disabled]="disabled"
        [readOnly]="readOnly"
        [attr.aria-invalid]="error ? 'true' : null"
        [attr.aria-describedby]="error ? errorId : null"
        (input)="handleInput($event)"
        (keydown)="handleKeydown($event)"
        (blur)="onTouched()"
      />
      @if (error) {
        <p class="ntum-number-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-number-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-number-input-field label {
      font-weight: 600;
    }
    .ntum-number-input-field input {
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
    .ntum-number-input-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-number-input-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-number-input-field input:read-only {
      cursor: default;
    }
    .ntum-number-input-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-number-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumNumberInputComponent implements ControlValueAccessor, Validator, OnChanges {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-number-input-${++nextNumberInputId}`;
  @Input() public variant: NtumNumberInputVariant = 'native';
  @Input() public placeholder = '';
  @Input() public name: string | null = null;
  @Input() public autocomplete: string | null = null;
  @Input({ transform: booleanAttribute }) public readOnly = false;
  @Input() public min: number | null = null;
  @Input() public max: number | null = null;
  @Input() public step: number | 'any' = 'any';
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }

  protected value: number | null = null;
  protected displayValue = '';
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: number | null) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['min'] || changes['max'] || changes['step'] || changes['variant'])
      this.onValidatorChange();
  }
  public writeValue(value: number | null): void {
    this.value = value !== null && Number.isFinite(value) ? value : null;
    this.displayValue = this.value?.toString() ?? '';
    if (this.nativeInput) this.nativeInput.nativeElement.value = this.displayValue;
    this.changeDetector.markForCheck();
  }
  public focus(): void {
    this.nativeInput?.nativeElement.focus();
  }
  public registerOnChange(fn: (value: number | null) => void): void {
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
    const value = control.value as number | null;
    if (value === null || value === undefined) return this.required ? { required: true } : null;
    if (!Number.isFinite(value)) return { number: true };
    if (this.variant === 'integer' && !Number.isInteger(value)) return { integer: true };
    if (this.variant === 'decimal' && Math.abs(value * 100 - Math.round(value * 100)) > 1e-8)
      return { decimal: true };
    if (this.min !== null && value < this.min) return { min: { min: this.min, actual: value } };
    if (this.max !== null && value > this.max) return { max: { max: this.max, actual: value } };
    if (this.step !== 'any' && this.step > 0) {
      const base = this.min ?? 0;
      const steps = (value - base) / this.step;
      if (Math.abs(steps - Math.round(steps)) > 1e-8) {
        return { step: { step: this.step, actual: value } };
      }
    }
    return null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (this.variant === 'native') {
      this.displayValue = input.value;
      this.value =
        input.value === '' || !Number.isFinite(input.valueAsNumber) ? null : input.valueAsNumber;
    } else {
      const sanitized =
        this.variant === 'integer'
          ? input.value.replace(/\D/g, '')
          : input.value.replace(/[^\d.,]/g, '').replace(/^(\d*[.,]\d{0,2}).*$/, '$1');
      if (input.value !== sanitized) input.value = sanitized;
      this.displayValue = sanitized;
      const parsed = Number(sanitized.replace(',', '.'));
      this.value = sanitized && Number.isFinite(parsed) ? parsed : null;
    }
    this.onChange(this.value);
  }
  protected handleKeydown(event: KeyboardEvent): void {
    if (
      this.variant === 'native' ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    const allowedKeys = new Set([
      'Backspace',
      'Delete',
      'Tab',
      'Enter',
      'Escape',
      'ArrowLeft',
      'ArrowRight',
      'Home',
      'End',
    ]);
    if (
      allowedKeys.has(event.key) ||
      /^\d$/.test(event.key) ||
      (this.variant === 'decimal' && /^[.,]$/.test(event.key))
    )
      return;
    event.preventDefault();
  }
}
