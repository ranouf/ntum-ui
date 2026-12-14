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

let nextMoneyInputId = 0;

/** A currency amount in major units, exposed as a number-or-null form value. */
@Component({
  selector: 'ntum-money-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumMoneyInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumMoneyInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-money-input-field">
      <label [for]="id"
        >{{ label }} ({{ currency }})
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-money-input-control">
        <span aria-hidden="true">{{ currency }}</span>
        <input
          #nativeInput
          [id]="id"
          type="number"
          [value]="value ?? ''"
          [attr.min]="min"
          [attr.max]="max"
          [attr.step]="step"
          [placeholder]="placeholder"
          [required]="required"
          [disabled]="disabled"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (input)="handleInput($event)"
          (blur)="onTouched()"
        />
      </div>
      @if (error) {
        <p class="ntum-money-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-money-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-money-input-field label {
      font-weight: 600;
    }
    .ntum-money-input-control {
      display: flex;
      align-items: center;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
    }
    .ntum-money-input-control span {
      padding-left: var(--ntum-space-3);
    }
    .ntum-money-input-field input {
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
    .ntum-money-input-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-money-input-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-money-input-control:has(input[aria-invalid='true']) {
      border-color: var(--ntum-danger);
    }
    .ntum-money-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumMoneyInputComponent implements ControlValueAccessor, Validator, OnChanges {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-money-input-${++nextMoneyInputId}`;
  @Input() public placeholder = '';
  @Input() public currency = 'CAD';
  @Input() public min: number | null = null;
  @Input() public max: number | null = null;
  @Input() public step: number | 'any' = 0.01;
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
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: number | null) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['min'] || changes['max'] || changes['step']) this.onValidatorChange();
  }
  public writeValue(value: number | null): void {
    this.value = value !== null && Number.isFinite(value) ? value : null;
    if (this.nativeInput) this.nativeInput.nativeElement.value = this.value?.toString() ?? '';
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
    this.value =
      input.value === '' || !Number.isFinite(input.valueAsNumber) ? null : input.valueAsNumber;
    this.onChange(this.value);
  }
}
