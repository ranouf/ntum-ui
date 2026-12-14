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
  OnDestroy,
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
import { NtumCalendarComponent } from '../calendar/calendar.component';

let nextDatePickerId = 0;

/** An ISO date form field with a native input and a calendar selection panel. */
@Component({
  selector: 'ntum-date-picker',
  standalone: true,
  imports: [NtumCalendarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumDatePickerComponent),
      multi: true,
    },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumDatePickerComponent), multi: true },
  ],
  template: `
    <div class="ntum-date-picker-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-date-picker-control">
        <input
          #nativeInput
          [id]="id"
          type="date"
          [value]="value"
          [attr.min]="min"
          [attr.max]="max"
          [required]="required"
          [disabled]="disabled"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (input)="handleInput($event)"
          (blur)="onTouched()"
        />
        <button
          #calendarTrigger
          type="button"
          class="ntum-date-picker-trigger"
          [disabled]="disabled"
          [attr.aria-label]="'Open ' + label + ' calendar'"
          aria-haspopup="dialog"
          [attr.aria-expanded]="open"
          [attr.aria-controls]="open ? panelId : null"
          (click)="toggleCalendar()"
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
        </button>
      </div>
      @if (open) {
        <div
          #calendarPanel
          class="ntum-date-picker-panel"
          [id]="panelId"
          role="dialog"
          [attr.aria-label]="label + ' calendar'"
          [style.left.px]="panelLeft"
          [style.top.px]="panelTop"
        >
          <ntum-calendar
            [label]="label + ' dates'"
            [locale]="locale"
            [min]="min ?? ''"
            [max]="max ?? ''"
            [allowedDates]="allowedDates"
            [value]="value"
            (valueChange)="selectCalendarDate($event)"
          />
        </div>
      }
      @if (error) {
        <p class="ntum-date-picker-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-date-picker-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-date-picker-field label {
      font-weight: 600;
    }
    .ntum-date-picker-control {
      display: flex;
      min-width: 0;
    }
    .ntum-date-picker-field input {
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
    .ntum-date-picker-trigger {
      display: grid;
      place-items: center;
      flex: none;
      width: var(--ntum-control-height);
      border: 1px solid var(--ntum-border);
      border-left: 0;
      border-radius: 0 var(--ntum-radius) var(--ntum-radius) 0;
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      cursor: pointer;
    }
    .ntum-date-picker-trigger svg {
      width: 1.25rem;
      height: 1.25rem;
    }
    .ntum-date-picker-trigger:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-date-picker-trigger:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-date-picker-panel {
      position: fixed;
      z-index: var(--ntum-z-dropdown);
      max-width: calc(100vw - 16px);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-date-picker-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-date-picker-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-date-picker-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-date-picker-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumDatePickerComponent
  implements ControlValueAccessor, Validator, OnChanges, OnDestroy
{
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @ViewChild('calendarTrigger') private calendarTrigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('calendarPanel') private calendarPanel?: ElementRef<HTMLElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-date-picker-${++nextDatePickerId}`;
  @Input() public min: string | null = null;
  @Input() public max: string | null = null;
  @Input() public locale = 'en-CA';
  @Input() public allowedDates: readonly string[] | null = null;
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
  protected panelLeft = 0;
  protected panelTop = 0;
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly reposition = (): void => this.positionPanel();
  private onChange: (value: string) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }
  protected get panelId(): string {
    return `${this.id}-calendar`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['min'] || changes['max'] || changes['allowedDates']) this.onValidatorChange();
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
    if (disabled && this.open) this.closeCalendar(false);
    if (this.nativeInput) this.nativeInput.nativeElement.disabled = disabled;
    this.changeDetector.markForCheck();
  }
  public validate(control: AbstractControl): ValidationErrors | null {
    const value = (control.value ?? '') as string;
    if (this.required && value === '') return { required: true };
    if (value === '') return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { date: true };
    const parsed = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value) {
      return { date: true };
    }
    if (this.min !== null && value < this.min) return { min: { min: this.min, actual: value } };
    if (this.max !== null && value > this.max) return { max: { max: this.max, actual: value } };
    if (this.allowedDates !== null && !this.allowedDates.includes(value))
      return { allowedDates: true };
    return null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
  }
  protected toggleCalendar(): void {
    if (this.disabled) return;
    if (this.open) {
      this.closeCalendar(false);
      return;
    }
    this.open = true;
    document.addEventListener('scroll', this.reposition, true);
    setTimeout(() => {
      this.positionPanel();
      requestAnimationFrame(() => this.positionPanel());
      const day = this.host.nativeElement.querySelector<HTMLButtonElement>(
        'ntum-calendar [aria-pressed="true"]:not(:disabled), ntum-calendar [data-date]:not(:disabled)',
      );
      day?.focus();
    });
  }
  protected selectCalendarDate(iso: string): void {
    this.value = iso;
    if (this.nativeInput) this.nativeInput.nativeElement.value = iso;
    this.onChange(iso);
    this.closeCalendar(true);
  }
  private closeCalendar(restoreFocus: boolean): void {
    this.open = false;
    document.removeEventListener('scroll', this.reposition, true);
    this.onTouched();
    if (restoreFocus) this.calendarTrigger?.nativeElement.focus();
    this.changeDetector.markForCheck();
  }
  private positionPanel(): void {
    if (!this.open || !this.calendarPanel || !this.calendarTrigger) return;
    const rect = this.calendarTrigger.nativeElement.getBoundingClientRect();
    const panel = this.calendarPanel.nativeElement.getBoundingClientRect();
    const width = Math.min(panel.width, window.innerWidth - 16);
    const below = window.innerHeight - rect.bottom - 8;
    const above = rect.top - 8;
    this.panelLeft = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
    this.panelTop =
      panel.height > below && above > below
        ? Math.max(8, rect.top - panel.height - 4)
        : Math.min(rect.bottom + 4, Math.max(8, window.innerHeight - panel.height - 8));
    this.changeDetector.markForCheck();
  }
  @HostListener('document:pointerdown', ['$event'])
  protected onOutsidePointer(event: PointerEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node | null))
      this.closeCalendar(false);
  }
  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open) this.closeCalendar(true);
  }
  @HostListener('window:resize')
  protected onResize(): void {
    this.positionPanel();
  }
  public ngOnDestroy(): void {
    if (typeof document !== 'undefined')
      document.removeEventListener('scroll', this.reposition, true);
  }
}
