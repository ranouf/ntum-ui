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
import { LucideDynamicIcon, LucidePercent } from '@lucide/angular';

let nextPercentInputId = 0;

export type NtumPercentInputVariant = 'native' | 'decimal';

/** A percentage in the 0–100 scale, exposed as a number-or-null form value. */
@Component({
  selector: 'ntum-percent-input',
  standalone: true,
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumPercentInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumPercentInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-percent-input-field">
      <label [for]="id"
        >{{ label }} (%)
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-percent-input-control">
        <input
          #nativeInput
          [id]="id"
          [type]="variant === 'native' ? 'number' : 'text'"
          [attr.inputmode]="variant === 'decimal' ? 'decimal' : null"
          [value]="displayValue"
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
          (blur)="onTouched()"
        />
        <svg class="ntum-percent-input-icon" [lucideIcon]="percentIcon" aria-hidden="true"></svg>
      </div>
      @if (error) {
        <p class="ntum-percent-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-percent-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-percent-input-field label {
      font-weight: 600;
    }
    .ntum-percent-input-control {
      display: flex;
      align-items: center;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
    }
    .ntum-percent-input-field input {
      box-sizing: border-box;
      width: 100%;
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 0;
      border-radius: inherit;
      background: transparent;
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-percent-input-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-percent-input-icon {
      width: 1.1rem;
      height: 1.1rem;
      margin-right: var(--ntum-space-3);
      color: var(--ntum-muted);
      flex: none;
    }
    .ntum-percent-input-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-percent-input-field input:read-only {
      cursor: default;
    }
    .ntum-percent-input-control:has(input[aria-invalid='true']) {
      border-color: var(--ntum-danger);
    }
    .ntum-percent-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumPercentInputComponent implements ControlValueAccessor, Validator, OnChanges {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-percent-input-${++nextPercentInputId}`;
  @Input() public variant: NtumPercentInputVariant = 'native';
  @Input() public placeholder = '';
  @Input() public name: string | null = null;
  @Input() public autocomplete: string | null = null;
  @Input({ transform: booleanAttribute }) public readOnly = false;
  @Input() public min = 0;
  @Input() public max = 100;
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
  protected readonly percentIcon = LucidePercent;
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
    if (this.variant === 'decimal' && Math.abs(value * 100 - Math.round(value * 100)) > 1e-8)
      return { decimal: true };
    if (value < this.min) return { min: { min: this.min, actual: value } };
    if (value > this.max) return { max: { max: this.max, actual: value } };
    if (this.step !== 'any' && this.step > 0) {
      const steps = (value - this.min) / this.step;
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
      this.displayValue = this.sanitize(input.value);
      if (input.value !== this.displayValue) input.value = this.displayValue;
      const parsed = Number(this.displayValue);
      this.value = this.displayValue && Number.isFinite(parsed) ? parsed : null;
    }
    this.onChange(this.value);
  }
  private sanitize(rawValue: string): string {
    const normalized = rawValue.replace(',', '.').replace(/[^\d.]/g, '');
    const [wholePart, ...decimalParts] = normalized.split('.');
    const decimalPart = decimalParts.join('').slice(0, 2);
    if (normalized.startsWith('.')) return decimalPart ? `0.${decimalPart}` : '0.';
    if (decimalParts.length === 0) return wholePart;
    return `${wholePart}.${decimalPart}`;
  }
}
