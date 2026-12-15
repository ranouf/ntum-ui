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
  OnDestroy,
  Output,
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
import { LucideDynamicIcon, LucideSearch, LucideX } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';

let nextSearchInputId = 0;

/** A native search field with clear, debounced change and Enter submission events. */
@Component({
  selector: 'ntum-search-input',
  standalone: true,
  imports: [LucideDynamicIcon, NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumSearchInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumSearchInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-search-input-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-search-input-control">
        <svg class="ntum-search-input-icon" [lucideIcon]="searchIcon" aria-hidden="true"></svg>
        <input
          #nativeInput
          [id]="id"
          type="search"
          [value]="value"
          [placeholder]="placeholder"
          [attr.name]="name"
          [attr.autocomplete]="autocomplete"
          [required]="required"
          [disabled]="disabled"
          [readOnly]="readOnly"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (input)="handleInput($event)"
          (keydown.enter)="submit()"
          (blur)="handleBlur()"
        />
        @if (value && !disabled && !readOnly) {
          <ntum-button
            class="ntum-search-input-clear"
            label="Clear search"
            [icon]="clearIcon"
            [variant]="outlineVariant"
            [size]="smallSize"
            (click)="clear()"
          />
        }
      </div>
      @if (error) {
        <p class="ntum-search-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-search-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-search-input-field label {
      font-weight: 600;
    }
    .ntum-search-input-control {
      position: relative;
      min-width: 0;
    }
    .ntum-search-input-icon {
      position: absolute;
      top: 50%;
      left: var(--ntum-space-3);
      width: 1.1rem;
      height: 1.1rem;
      color: var(--ntum-muted);
      pointer-events: none;
      transform: translateY(-50%);
    }
    .ntum-search-input-control input {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      min-height: var(--ntum-control-height);
      padding: 0 calc(var(--ntum-control-height-small) + var(--ntum-space-4)) 0 2.75rem;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-search-input-control input::-webkit-search-cancel-button {
      display: none;
    }
    .ntum-search-input-clear {
      position: absolute;
      top: 50%;
      right: var(--ntum-space-1);
      transform: translateY(-50%);
    }
    .ntum-search-input-control input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-search-input-control input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-search-input-control input:read-only {
      cursor: default;
    }
    .ntum-search-input-control input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-search-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumSearchInputComponent implements ControlValueAccessor, Validator, OnDestroy {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-search-input-${++nextSearchInputId}`;
  @Input() public placeholder = '';
  @Input() public name: string | null = null;
  @Input() public autocomplete: string | null = null;
  @Input({ transform: booleanAttribute }) public readOnly = false;
  @Input({ transform: booleanAttribute }) public trimOnBlur = true;
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }
  @Output() public readonly submitted = new EventEmitter<string>();
  @Output() public readonly debouncedChange = new EventEmitter<string>();

  protected value = '';
  protected readonly searchIcon = LucideSearch;
  protected readonly clearIcon = LucideX;
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected readonly smallSize = NtumButtonSize.Small;
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;
  private pendingChange: ReturnType<typeof setTimeout> | undefined;

  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public writeValue(value: string | null): void {
    this.cancelPendingSearch();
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
    return this.required && (control.value === null || control.value === '')
      ? { required: true }
      : null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  public ngOnDestroy(): void {
    this.cancelPendingSearch();
  }
  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
    this.debounce(this.value);
  }
  protected handleBlur(): void {
    if (this.trimOnBlur && !this.readOnly && !this.disabled) {
      const trimmed = this.value.trim();
      if (trimmed !== this.value) {
        this.value = trimmed;
        if (this.nativeInput) this.nativeInput.nativeElement.value = trimmed;
        this.onChange(trimmed);
        this.debounce(trimmed);
      }
    }
    this.onTouched();
  }
  protected submit(): void {
    this.submitted.emit(this.value);
  }
  protected clear(): void {
    if (this.disabled || this.readOnly || !this.value) return;
    this.value = '';
    this.onChange(this.value);
    this.debounce(this.value);
    this.onTouched();
    if (this.nativeInput) {
      this.nativeInput.nativeElement.value = '';
      this.nativeInput.nativeElement.focus();
    }
    this.changeDetector.markForCheck();
  }
  private debounce(value: string): void {
    this.cancelPendingSearch();
    this.pendingChange = setTimeout(() => this.debouncedChange.emit(value), 250);
  }
  private cancelPendingSearch(): void {
    if (this.pendingChange !== undefined) clearTimeout(this.pendingChange);
    this.pendingChange = undefined;
  }
}
