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

export interface NtumDateRange {
  start: string;
  end: string;
}

let nextDateRangeId = 0;

function validIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

/** Two native calendar fields exposed as one start/end reactive form value. */
@Component({
  selector: 'ntum-date-range-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumDateRangePickerComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumDateRangePickerComponent),
      multi: true,
    },
  ],
  template: `
    <fieldset class="ntum-date-range-picker-field" [attr.aria-describedby]="error ? errorId : null">
      <legend>
        {{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </legend>
      <div class="ntum-date-range-picker-fields">
        <div>
          <label [for]="startId">Start date</label>
          <input
            #startInput
            [id]="startId"
            type="date"
            [value]="value?.start ?? ''"
            [attr.min]="min"
            [attr.max]="max"
            [required]="required"
            [disabled]="disabled"
            [attr.aria-invalid]="error ? 'true' : null"
            [attr.aria-describedby]="error ? errorId : null"
            (input)="handleInput()"
            (blur)="onTouched()"
          />
        </div>
        <div>
          <label [for]="endId">End date</label>
          <input
            #endInput
            [id]="endId"
            type="date"
            [value]="value?.end ?? ''"
            [attr.min]="min"
            [attr.max]="max"
            [required]="required"
            [disabled]="disabled"
            [attr.aria-invalid]="error ? 'true' : null"
            [attr.aria-describedby]="error ? errorId : null"
            (input)="handleInput()"
            (blur)="onTouched()"
          />
        </div>
      </div>
      @if (error) {
        <p class="ntum-date-range-picker-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </fieldset>
  `,
  styles: `
    .ntum-date-range-picker-field {
      display: grid;
      gap: var(--ntum-space-2);
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-date-range-picker-field legend {
      padding: 0;
      font-weight: 600;
    }
    .ntum-date-range-picker-fields {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
      gap: var(--ntum-space-3);
    }
    .ntum-date-range-picker-fields > div {
      display: grid;
      gap: var(--ntum-space-2);
    }
    .ntum-date-range-picker-fields label {
      font-size: var(--ntum-font-size-small);
    }
    .ntum-date-range-picker-fields input {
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
    .ntum-date-range-picker-fields input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-date-range-picker-fields input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-date-range-picker-fields input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-date-range-picker-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumDateRangePickerComponent implements ControlValueAccessor, Validator, OnChanges {
  @ViewChild('startInput') private startInput?: ElementRef<HTMLInputElement>;
  @ViewChild('endInput') private endInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-date-range-picker-${++nextDateRangeId}`;
  @Input() public min: string | null = null;
  @Input() public max: string | null = null;
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }

  protected value: NtumDateRange | null = null;
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: NtumDateRange | null) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get startId(): string {
    return `${this.id}-start`;
  }
  protected get endId(): string {
    return `${this.id}-end`;
  }
  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['min'] || changes['max']) this.onValidatorChange();
  }
  public writeValue(value: NtumDateRange | null): void {
    this.value = value;
    if (this.startInput) this.startInput.nativeElement.value = value?.start ?? '';
    if (this.endInput) this.endInput.nativeElement.value = value?.end ?? '';
    this.changeDetector.markForCheck();
  }
  public registerOnChange(fn: (value: NtumDateRange | null) => void): void {
    this.onChange = fn;
  }
  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  public setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (this.startInput) this.startInput.nativeElement.disabled = disabled;
    if (this.endInput) this.endInput.nativeElement.disabled = disabled;
    this.changeDetector.markForCheck();
  }
  public validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value as NtumDateRange | null;
    if (value === null || (!value.start && !value.end))
      return this.required ? { required: true } : null;
    if (!value.start || !value.end) return { dateRangeIncomplete: true };
    if (!validIsoDate(value.start) || !validIsoDate(value.end)) return { date: true };
    if (this.min !== null && (value.start < this.min || value.end < this.min)) {
      return { min: { min: this.min, actual: value } };
    }
    if (this.max !== null && (value.start > this.max || value.end > this.max)) {
      return { max: { max: this.max, actual: value } };
    }
    if (value.start > value.end) return { dateRangeOrder: true };
    return null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(): void {
    const start = this.startInput?.nativeElement.value ?? '';
    const end = this.endInput?.nativeElement.value ?? '';
    this.value = !start && !end ? null : { start, end };
    this.onChange(this.value);
  }
}
