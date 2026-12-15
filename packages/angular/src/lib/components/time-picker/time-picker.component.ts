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

let nextTimePickerId = 0;

/** A 24-hour HH:mm form field with native entry and hour/minute selection. */
@Component({
  selector: 'ntum-time-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumTimePickerComponent),
      multi: true,
    },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumTimePickerComponent), multi: true },
  ],
  template: `
    <div class="ntum-time-picker-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-time-picker-control">
        <input
          #nativeInput
          [id]="id"
          type="time"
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
          #timeTrigger
          type="button"
          class="ntum-time-picker-trigger"
          [disabled]="disabled"
          [attr.aria-label]="'Choose ' + label"
          aria-haspopup="dialog"
          [attr.aria-expanded]="open"
          [attr.aria-controls]="open ? panelId : null"
          (click)="togglePanel()"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </button>
      </div>
      @if (open) {
        <div
          #timePanel
          class="ntum-time-picker-panel"
          [id]="panelId"
          role="dialog"
          [attr.aria-label]="label + ' choices'"
          [style.left.px]="panelLeft"
          [style.top.px]="panelTop"
        >
          <div class="ntum-time-picker-column">
            <span id="{{ panelId }}-hours">Hours</span>
            <div role="group" [attr.aria-labelledby]="panelId + '-hours'">
              @for (hour of hours; track hour) {
                <button
                  type="button"
                  [disabled]="!canSelectHour(hour)"
                  [attr.aria-pressed]="draftHour === hour"
                  (click)="selectHour(hour)"
                >
                  {{ hour }}
                </button>
              }
            </div>
          </div>
          <div class="ntum-time-picker-column">
            <span id="{{ panelId }}-minutes">Minutes</span>
            <div role="group" [attr.aria-labelledby]="panelId + '-minutes'">
              @for (minute of minutes; track minute) {
                <button
                  type="button"
                  [disabled]="!canSelectMinute(minute)"
                  [attr.aria-pressed]="draftMinute === minute"
                  (click)="selectMinute(minute)"
                >
                  {{ minute }}
                </button>
              }
            </div>
          </div>
        </div>
      }
      @if (error) {
        <p class="ntum-time-picker-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-time-picker-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-time-picker-field label {
      font-weight: 600;
    }
    .ntum-time-picker-control {
      display: flex;
      min-width: 0;
    }
    .ntum-time-picker-field input {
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
    .ntum-time-picker-trigger {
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
    .ntum-time-picker-trigger svg {
      width: 1.25rem;
      height: 1.25rem;
    }
    .ntum-time-picker-trigger:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-time-picker-panel {
      position: fixed;
      z-index: var(--ntum-z-dropdown);
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ntum-space-2);
      width: 11rem;
      max-width: calc(100vw - 16px);
      padding: var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-time-picker-column {
      display: grid;
      gap: var(--ntum-space-2);
      min-width: 0;
    }
    .ntum-time-picker-column > span {
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
      font-weight: 600;
      text-align: center;
    }
    .ntum-time-picker-column > div {
      display: grid;
      gap: 2px;
      max-height: 12rem;
      overflow-y: auto;
    }
    .ntum-time-picker-column button {
      min-height: 2rem;
      border: 0;
      border-radius: var(--ntum-radius-small);
      background: transparent;
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-time-picker-column button:hover:not(:disabled) {
      background: var(--ntum-surface);
    }
    .ntum-time-picker-column button[aria-pressed='true'] {
      background: var(--ntum-primary);
      color: var(--ntum-primary-foreground);
    }
    .ntum-time-picker-column button:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .ntum-time-picker-trigger:focus-visible,
    .ntum-time-picker-column button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-time-picker-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-time-picker-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-time-picker-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-time-picker-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumTimePickerComponent
  implements ControlValueAccessor, Validator, OnChanges, OnDestroy
{
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @ViewChild('timeTrigger') private timeTrigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('timePanel') private timePanel?: ElementRef<HTMLElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-time-picker-${++nextTimePickerId}`;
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

  protected value = '';
  protected open = false;
  protected panelLeft = 0;
  protected panelTop = 0;
  protected draftHour = '09';
  protected draftMinute = '00';
  protected readonly hours = Array.from({ length: 24 }, (_, index) =>
    String(index).padStart(2, '0'),
  );
  protected readonly minutes = Array.from({ length: 12 }, (_, index) =>
    String(index * 5).padStart(2, '0'),
  );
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
    return `${this.id}-choices`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['min'] || changes['max']) this.onValidatorChange();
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
    if (disabled && this.open) this.closePanel(false);
    if (this.nativeInput) this.nativeInput.nativeElement.disabled = disabled;
    this.changeDetector.markForCheck();
  }
  public validate(control: AbstractControl): ValidationErrors | null {
    const value = (control.value ?? '') as string;
    if (this.required && value === '') return { required: true };
    if (value === '') return null;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return { time: true };
    if (this.min !== null && value < this.min) return { min: { min: this.min, actual: value } };
    if (this.max !== null && value > this.max) return { max: { max: this.max, actual: value } };
    return null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
  }
  protected togglePanel(): void {
    if (this.disabled) return;
    if (this.open) {
      this.closePanel(false);
      return;
    }
    const [hour, minute] = this.value.split(':');
    this.draftHour = hour || this.min?.slice(0, 2) || '09';
    this.draftMinute = minute || '00';
    this.open = true;
    document.addEventListener('scroll', this.reposition, true);
    setTimeout(() => {
      this.positionPanel();
      const selected = this.host.nativeElement.querySelector<HTMLButtonElement>(
        '.ntum-time-picker-column button[aria-pressed="true"]:not(:disabled)',
      );
      selected?.focus();
    });
  }
  protected canSelectHour(hour: string): boolean {
    return this.minutes.some((minute) => this.isAllowed(`${hour}:${minute}`));
  }
  protected canSelectMinute(minute: string): boolean {
    return this.isAllowed(`${this.draftHour}:${minute}`);
  }
  protected selectHour(hour: string): void {
    if (!this.canSelectHour(hour)) return;
    this.draftHour = hour;
    if (!this.canSelectMinute(this.draftMinute))
      this.draftMinute = this.minutes.find((minute) => this.canSelectMinute(minute)) ?? '00';
    this.changeDetector.markForCheck();
  }
  protected selectMinute(minute: string): void {
    if (!this.canSelectMinute(minute)) return;
    this.draftMinute = minute;
    this.value = `${this.draftHour}:${minute}`;
    if (this.nativeInput) this.nativeInput.nativeElement.value = this.value;
    this.onChange(this.value);
    this.closePanel(true);
  }
  private isAllowed(value: string): boolean {
    return (this.min === null || value >= this.min) && (this.max === null || value <= this.max);
  }
  private closePanel(restoreFocus: boolean): void {
    this.open = false;
    document.removeEventListener('scroll', this.reposition, true);
    this.onTouched();
    if (restoreFocus) this.timeTrigger?.nativeElement.focus();
    this.changeDetector.markForCheck();
  }
  private positionPanel(): void {
    if (!this.open || !this.timePanel || !this.timeTrigger) return;
    const rect = this.timeTrigger.nativeElement.getBoundingClientRect();
    const panel = this.timePanel.nativeElement.getBoundingClientRect();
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
      this.closePanel(false);
  }
  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open) this.closePanel(true);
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
