import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  forwardRef,
  HostListener,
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
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';
import { NtumCalendarComponent } from '../calendar/calendar.component';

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

function isoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Two native calendar fields exposed as one start/end reactive form value. */
@Component({
  selector: 'ntum-date-range-picker',
  standalone: true,
  imports: [NtumButtonComponent, NtumCalendarComponent],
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
    <div class="ntum-date-range-picker-field">
      <label [for]="triggerId">
        {{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <button
        #trigger
        [id]="triggerId"
        type="button"
        class="ntum-date-range-picker-trigger"
        [class.is-filter]="variant === 'filter'"
        [disabled]="disabled"
        [attr.aria-expanded]="open"
        [attr.aria-controls]="panelId"
        [attr.aria-invalid]="error ? 'true' : null"
        [attr.aria-describedby]="error ? errorId : null"
        (click)="toggle()"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M7 3v4M17 3v4M3 10h18" />
        </svg>
        <span>{{ displayValue }}</span>
      </button>
      @if (open) {
        <div
          [id]="panelId"
          class="ntum-date-range-picker-panel"
          [class.is-above]="openAbove"
          [style.left.px]="panelOffset"
        >
          <div class="ntum-date-range-picker-summary" aria-live="polite">
            <span
              >Start<strong>{{ draftStart ? formatDate(draftStart) : '—' }}</strong></span
            >
            <span
              >End<strong>{{ draftEnd ? formatDate(draftEnd) : '—' }}</strong></span
            >
          </div>
          <div class="ntum-date-range-picker-calendars">
            <ntum-calendar
              label="Start date"
              [locale]="locale"
              [min]="min ?? ''"
              [max]="max ?? ''"
              [displayMonth]="monthIso(0)"
              [rangeStart]="draftStart"
              [rangeEnd]="draftEnd"
              [value]="draftStart"
              (valueChange)="selectDate($event)"
            />
            <ntum-calendar
              label="End date"
              [locale]="locale"
              [min]="min ?? ''"
              [max]="max ?? ''"
              [displayMonth]="monthIso(1)"
              [rangeStart]="draftStart"
              [rangeEnd]="draftEnd"
              [value]="draftEnd"
              (valueChange)="selectDate($event)"
            />
          </div>
          <div class="ntum-date-range-picker-actions">
            <ntum-button [variant]="outlineVariant" (click)="clear()">Clear</ntum-button>
            <ntum-button (click)="apply()">Apply</ntum-button>
          </div>
        </div>
      }
      @if (error) {
        <p class="ntum-date-range-picker-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-date-range-picker-field {
      position: relative;
      display: grid;
      gap: var(--ntum-space-2);
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-date-range-picker-field > label {
      font-weight: 600;
    }
    .ntum-date-range-picker-trigger {
      display: flex;
      align-items: center;
      gap: var(--ntum-space-3);
      box-sizing: border-box;
      width: 100%;
      min-height: var(--ntum-control-height-large);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .ntum-date-range-picker-trigger svg {
      width: 1.25rem;
      height: 1.25rem;
      flex: none;
      color: var(--ntum-muted);
    }
    .ntum-date-range-picker-trigger span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ntum-date-range-picker-trigger:hover:not(:disabled) {
      border-color: var(--ntum-primary);
    }
    .ntum-date-range-picker-trigger.is-filter {
      min-height: var(--ntum-control-height);
      border-color: transparent;
      background: var(--ntum-surface);
    }
    .ntum-date-range-picker-trigger:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .ntum-date-range-picker-trigger[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-date-range-picker-panel {
      position: absolute;
      z-index: 20;
      top: calc(100% + var(--ntum-space-2));
      left: 0;
      box-sizing: border-box;
      width: min(40rem, calc(100vw - 2rem));
      padding: var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      box-shadow: 0 12px 32px color-mix(in srgb, var(--ntum-foreground) 14%, transparent);
    }
    .ntum-date-range-picker-panel.is-above {
      top: auto;
      bottom: calc(100% + var(--ntum-space-2));
    }
    .ntum-date-range-picker-summary {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ntum-space-3);
      margin-bottom: var(--ntum-space-3);
    }
    .ntum-date-range-picker-summary span {
      display: grid;
      gap: var(--ntum-space-1);
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-date-range-picker-summary strong {
      color: var(--ntum-foreground);
      font-size: 1rem;
      font-weight: 600;
    }
    .ntum-date-range-picker-calendars {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ntum-space-3);
    }
    .ntum-date-range-picker-calendars ntum-calendar {
      min-width: 0;
    }
    .ntum-date-range-picker-actions {
      display: flex;
      justify-content: space-between;
      gap: var(--ntum-space-3);
      margin-top: var(--ntum-space-3);
      padding-top: var(--ntum-space-3);
      border-top: 1px solid var(--ntum-border);
    }
    .ntum-date-range-picker-field button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    @media (max-width: 42rem) {
      .ntum-date-range-picker-calendars {
        grid-template-columns: 1fr;
      }
      .ntum-date-range-picker-calendars ntum-calendar:nth-child(2) {
        display: none;
      }
      .ntum-date-range-picker-panel {
        width: min(20rem, calc(100vw - 2rem));
      }
    }
    .ntum-date-range-picker-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumDateRangePickerComponent implements ControlValueAccessor, Validator, OnChanges {
  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-date-range-picker-${++nextDateRangeId}`;
  @Input() public locale = 'en-CA';
  @Input() public placeholder = 'Choose dates';
  @Input() public variant: 'default' | 'filter' = 'default';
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
  protected open = false;
  protected openAbove = false;
  protected panelOffset = 0;
  protected draftStart = '';
  protected draftEnd = '';
  protected viewed = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected onTouched: () => void = () => {};
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: NtumDateRange | null) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get triggerId(): string {
    return `${this.id}-trigger`;
  }
  protected get panelId(): string {
    return `${this.id}-panel`;
  }
  protected get errorId(): string {
    return `${this.id}-error`;
  }
  protected get displayValue(): string {
    if (!this.value?.start && !this.value?.end) return this.placeholder;
    return [this.value.start, this.value.end]
      .filter(Boolean)
      .map((date) => this.formatDate(date))
      .join(' – ');
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['min'] || changes['max']) this.onValidatorChange();
  }
  public writeValue(value: NtumDateRange | null): void {
    this.value = value;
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
    if (disabled) this.open = false;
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
  protected toggle(): void {
    if (this.disabled) return;
    this.open = !this.open;
    if (this.open) {
      this.draftStart = this.value?.start ?? '';
      this.draftEnd = this.value?.end ?? '';
      const anchor = validIsoDate(this.draftStart) ? this.draftStart : isoDate(new Date());
      const [year, month] = anchor.split('-').map(Number);
      this.viewed = new Date(year, month - 1, 1);
      setTimeout(() => this.positionPanel());
    } else this.onTouched();
  }
  protected formatDate(iso: string): string {
    if (!validIsoDate(iso)) return iso;
    return new Intl.DateTimeFormat(this.locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${iso}T12:00:00Z`));
  }
  protected monthIso(offset: number): string {
    const date = new Date(this.viewed.getFullYear(), this.viewed.getMonth() + offset, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }
  protected selectDate(iso: string): void {
    if (!this.draftStart || this.draftEnd) {
      this.draftStart = iso;
      this.draftEnd = '';
    } else if (iso < this.draftStart) {
      this.draftEnd = this.draftStart;
      this.draftStart = iso;
    } else this.draftEnd = iso;
  }
  protected apply(): void {
    if (!this.draftStart || !this.draftEnd) return;
    this.value = { start: this.draftStart, end: this.draftEnd };
    this.onChange(this.value);
    this.close();
  }
  protected clear(): void {
    this.value = null;
    this.onChange(null);
    this.close();
  }
  private close(): void {
    this.open = false;
    this.onTouched();
    this.trigger?.nativeElement.focus();
    this.changeDetector.markForCheck();
  }
  private positionPanel(): void {
    if (!this.open) return;
    const panel = this.host.nativeElement.querySelector<HTMLElement>(
      '.ntum-date-range-picker-panel',
    );
    if (!panel) return;
    this.panelOffset = 0;
    this.openAbove = false;
    const trigger = this.trigger?.nativeElement.getBoundingClientRect();
    if (!trigger) return;
    const margin = 8;
    this.panelOffset = Math.min(0, window.innerWidth - margin - trigger.left - panel.offsetWidth);
    const spaceBelow = window.innerHeight - trigger.bottom;
    this.openAbove = panel.offsetHeight + margin > spaceBelow && trigger.top > spaceBelow;
    this.changeDetector.markForCheck();
  }
  @HostListener('window:resize')
  protected onResize(): void {
    this.positionPanel();
  }
  @HostListener('document:pointerdown', ['$event'])
  protected onOutsidePointer(event: PointerEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node)) {
      this.open = false;
      this.onTouched();
      this.changeDetector.markForCheck();
    }
  }
  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open) this.close();
  }
}
