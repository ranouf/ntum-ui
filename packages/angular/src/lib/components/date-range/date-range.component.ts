import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  forwardRef,
  HostBinding,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  ControlValueAccessor,
  FormControl,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';
import {
  NtumDateRange,
  NtumDateRangePickerComponent,
} from '../date-range-picker/date-range-picker.component';

export interface NtumDateRangeValue {
  start: string;
  end: string;
}

export interface NtumDateRangeDates {
  from?: Date;
  to?: Date;
}

let nextRangeId = 0;

/** Compact calendar range with optional presets and a two-way value API. */
@Component({
  selector: 'ntum-date-range',
  standalone: true,
  imports: [NtumButtonComponent, NtumDateRangePickerComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumDateRangeComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumDateRangeComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-date-range">
      <ntum-date-range-picker
        [id]="id"
        [label]="label"
        [locale]="locale"
        [placeholder]="placeholder"
        [variant]="variant"
        [min]="min"
        [max]="max"
        [required]="required"
        [formControl]="rangeControl"
      />
      <div class="ntum-date-range-presets" role="group" [attr.aria-label]="label + ' presets'">
        <ntum-button [variant]="outlineVariant" [disabled]="disabled" (click)="applyPreset(0)"
          >Today</ntum-button
        >
        <ntum-button [variant]="outlineVariant" [disabled]="disabled" (click)="applyPreset(6)"
          >Last 7 days</ntum-button
        >
      </div>
      @if (invalid) {
        <p class="ntum-date-range-error" role="alert">End date must be on or after start date.</p>
      }
    </div>
  `,
  styles: `
    .ntum-date-range {
      display: grid;
      gap: var(--ntum-space-3);
      max-width: 100%;
      color: var(--ntum-foreground);
    }
    .ntum-date-range-presets {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ntum-space-2);
    }
    .ntum-date-range-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumDateRangeComponent implements ControlValueAccessor, Validator, OnChanges {
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-date-range-${++nextRangeId}`;
  @Input() public value: NtumDateRangeValue = { start: '', end: '' };
  @Input() public from?: Date;
  @Input() public to?: Date;
  @Input() public variant: 'default' | 'filter' = 'default';
  @Input({ transform: booleanAttribute }) public fullWidth = false;
  @Input() public locale = 'en-CA';
  @Input() public placeholder = 'Choose dates';
  @Input() public min: string | null = null;
  @Input() public max: string | null = null;
  @Input({ transform: booleanAttribute }) public required = false;
  @Input({ transform: booleanAttribute }) public disabled = false;
  @Output() public readonly valueChange = new EventEmitter<NtumDateRangeValue>();
  @Output() public readonly fromChange = new EventEmitter<Date | undefined>();
  @Output() public readonly toChange = new EventEmitter<Date | undefined>();
  @Output() public readonly rangeChange = new EventEmitter<NtumDateRangeDates>();

  protected readonly rangeControl = new FormControl<NtumDateRange | null>(null);
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  private onChange: (value: NtumDateRangeValue) => void = () => {};
  private onTouched: () => void = () => {};
  private onValidatorChange: () => void = () => {};

  public constructor() {
    const destroyRef = inject(DestroyRef);
    this.rangeControl.valueChanges.pipe(takeUntilDestroyed(destroyRef)).subscribe((range) => {
      const value = range ?? { start: '', end: '' };
      this.value = value;
      this.valueChange.emit(value);
      this.from = this.parseDate(value.start);
      this.to = this.parseDate(value.end);
      this.fromChange.emit(this.from);
      this.toChange.emit(this.to);
      this.rangeChange.emit({ from: this.from, to: this.to });
      this.onChange(value);
      this.onTouched();
    });
  }

  protected get invalid(): boolean {
    return !!this.value.start && !!this.value.end && this.value.end < this.value.start;
  }

  @HostBinding('style.display')
  protected get hostDisplay(): string {
    return this.fullWidth ? 'block' : 'inline-block';
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['from'] || changes['to']) {
      this.value = {
        start: this.from ? this.iso(this.from) : '',
        end: this.to ? this.iso(this.to) : '',
      };
      this.syncControl(this.value);
    } else if (changes['value']) this.syncControl(this.value);
    if (changes['disabled']) this.setDisabledState(this.disabled);
    if (changes['required'] || changes['min'] || changes['max']) this.onValidatorChange();
  }

  public writeValue(value: NtumDateRangeValue | null): void {
    this.value = value ?? { start: '', end: '' };
    this.syncControl(this.value);
  }

  public registerOnChange(fn: (value: NtumDateRangeValue) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) this.rangeControl.disable({ emitEvent: false });
    else this.rangeControl.enable({ emitEvent: false });
  }

  public validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value as NtumDateRangeValue | null;
    if (!value || (!value.start && !value.end)) return this.required ? { required: true } : null;
    if (!value.start || !value.end) return { dateRangeIncomplete: true };
    if (value.start > value.end) return { dateRangeOrder: true };
    if (this.min && (value.start < this.min || value.end < this.min)) return { min: true };
    if (this.max && (value.start > this.max || value.end > this.max)) return { max: true };
    return null;
  }

  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  protected applyPreset(daysBack: number): void {
    if (this.disabled) return;
    const end = new Date();
    const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - daysBack);
    this.rangeControl.setValue({ start: this.iso(start), end: this.iso(end) });
  }

  private syncControl(value: NtumDateRangeValue): void {
    this.rangeControl.setValue(
      value.start || value.end ? { start: value.start, end: value.end } : null,
      { emitEvent: false },
    );
  }

  private iso(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private parseDate(value: string): Date | undefined {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day, 12);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
      ? date
      : undefined;
  }
}
