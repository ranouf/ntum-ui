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
  OnChanges,
  Output,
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
  Validators,
} from '@angular/forms';
import { NtumDropdownComponent, NtumDropdownOption } from '../dropdown/dropdown.component';

let nextPhoneInputId = 0;

const countryFormats: Record<string, { template: string; placeholder: string }> = {
  '+1': { template: 'XXX XXX-XXXX', placeholder: '123 123-1234' },
  '+32': { template: 'XXX XX XX XX', placeholder: '123 12 12 12' },
  '+33': { template: 'X XX XX XX XX', placeholder: '1 23 45 67 89' },
  '+41': { template: 'XX XXX XX XX', placeholder: '12 345 67 89' },
  '+44': { template: 'XXXX XXX XXX', placeholder: '1234 123 123' },
};

/** A native telephone field with optional country selection and formatting. */
@Component({
  selector: 'ntum-phone-input',
  standalone: true,
  imports: [NtumDropdownComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumPhoneInputComponent),
      multi: true,
    },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumPhoneInputComponent), multi: true },
  ],
  template: `
    <div class="ntum-phone-input-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-phone-input-control">
        @if (countryCode !== null) {
          <ntum-dropdown
            [label]="label + ' country code'"
            [triggerId]="countryCodeId"
            [options]="countryOptions"
            [value]="countryCode"
            [compact]="true"
            [disabled]="disabled || readOnly"
            (valueChange)="selectCountryCode($event)"
          />
        }
        <input
          #nativeInput
          [id]="id"
          type="tel"
          inputmode="tel"
          [attr.autocomplete]="autocomplete"
          [attr.name]="name"
          [value]="value"
          [placeholder]="effectivePlaceholder"
          [attr.maxlength]="maxLength"
          [attr.pattern]="pattern"
          [required]="required"
          [disabled]="disabled"
          [readOnly]="readOnly"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (input)="handleInput($event)"
          (blur)="onTouched()"
        />
      </div>
      @if (error) {
        <p class="ntum-phone-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-phone-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-phone-input-field label {
      font-weight: 600;
    }
    .ntum-phone-input-control {
      display: flex;
      align-items: stretch;
      gap: var(--ntum-space-1);
      min-width: 0;
    }
    .ntum-phone-input-control ntum-dropdown {
      flex: none;
    }
    .ntum-phone-input-field input {
      box-sizing: border-box;
      flex: 1;
      min-width: 0;
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-phone-input-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-phone-input-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-phone-input-field input:read-only {
      cursor: default;
    }
    .ntum-phone-input-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-phone-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumPhoneInputComponent implements ControlValueAccessor, Validator, OnChanges {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-phone-input-${++nextPhoneInputId}`;
  @Input() public placeholder = '';
  @Input() public autocomplete: string | null = 'tel';
  @Input() public name: string | null = null;
  @Input({ transform: booleanAttribute }) public readOnly = false;
  @Input() public countryCode: string | null = null;
  @Input() public countryCodeId: string | null = null;
  @Input() public countryCodeOptions: readonly string[] = ['+1', '+32', '+33', '+41', '+44'];
  @Input() public pattern: string | null = null;
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Output() public readonly countryCodeChange = new EventEmitter<string>();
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
  protected get countryOptions(): readonly NtumDropdownOption[] {
    const codes =
      this.countryCode && !this.countryCodeOptions.includes(this.countryCode)
        ? [this.countryCode, ...this.countryCodeOptions]
        : this.countryCodeOptions;
    return codes.map((code) => ({ value: code, label: code }));
  }
  protected get effectivePlaceholder(): string {
    return (
      this.placeholder ||
      (this.countryCode ? countryFormats[this.countryCode]?.placeholder : '') ||
      ''
    );
  }
  protected get maxLength(): number | null {
    return this.countryCode ? (countryFormats[this.countryCode]?.template.length ?? null) : null;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['pattern']) this.onValidatorChange();
    if (changes['countryCode'] && this.countryCode) {
      this.value = this.formatValue(this.value);
      if (this.nativeInput) this.nativeInput.nativeElement.value = this.value;
      this.changeDetector.markForCheck();
    }
  }
  public writeValue(value: string | null): void {
    this.value = this.formatValue(value ?? '');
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
    if (this.required && (control.value === null || control.value === '')) {
      return { required: true };
    }
    return this.pattern ? Validators.pattern(this.pattern)(control) : null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(event: Event): void {
    this.value = this.formatValue((event.target as HTMLInputElement).value);
    (event.target as HTMLInputElement).value = this.value;
    this.onChange(this.value);
  }
  protected selectCountryCode(code: string): void {
    if (!code || code === this.countryCode || this.disabled || this.readOnly) return;
    this.countryCode = code;
    this.value = this.formatValue(this.value);
    if (this.nativeInput) this.nativeInput.nativeElement.value = this.value;
    this.countryCodeChange.emit(code);
    this.onChange(this.value);
    this.onTouched();
    this.changeDetector.markForCheck();
  }
  private formatValue(rawValue: string): string {
    if (!this.countryCode) return rawValue;
    const format = countryFormats[this.countryCode];
    if (!format) return rawValue;
    const prefix = this.countryCode.slice(1);
    let digits = rawValue.replace(/\D/g, '');
    if (rawValue.trim().startsWith(this.countryCode)) digits = digits.slice(prefix.length);
    const limit = [...format.template].filter((character) => character === 'X').length;
    digits = digits.slice(0, limit);
    let result = '';
    let index = 0;
    for (const token of format.template) {
      if (token === 'X') {
        if (index >= digits.length) break;
        result += digits[index++];
      } else if (index > 0 && index < digits.length) {
        result += token;
      }
    }
    return result;
  }
}
