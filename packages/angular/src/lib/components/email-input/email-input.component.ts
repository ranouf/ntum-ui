import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  forwardRef,
  inject,
  Input,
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
import { LucideDynamicIcon, LucideMail } from '@lucide/angular';

let nextEmailInputId = 0;

/** A native email field with Angular Forms email validation. */
@Component({
  selector: 'ntum-email-input',
  standalone: true,
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumEmailInputComponent),
      multi: true,
    },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumEmailInputComponent), multi: true },
  ],
  template: `
    <div class="ntum-email-input-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-email-input-control">
        @if (showIcon) {
          <svg class="ntum-email-input-icon" [lucideIcon]="mailIcon" aria-hidden="true"></svg>
        }
        <input
          #nativeInput
          [id]="id"
          type="email"
          inputmode="email"
          autocapitalize="off"
          [attr.autocomplete]="autocomplete"
          [attr.name]="name"
          [class.has-icon]="showIcon"
          [value]="value"
          [placeholder]="placeholder"
          [required]="required"
          [disabled]="disabled"
          [readOnly]="readOnly"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (input)="handleInput($event)"
          (blur)="handleBlur()"
        />
      </div>
      @if (error) {
        <p class="ntum-email-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-email-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-email-input-field label {
      font-weight: 600;
    }
    .ntum-email-input-control {
      position: relative;
      min-width: 0;
    }
    .ntum-email-input-icon {
      position: absolute;
      top: 50%;
      left: var(--ntum-space-3);
      width: 1.1rem;
      height: 1.1rem;
      color: var(--ntum-muted);
      pointer-events: none;
      transform: translateY(-50%);
    }
    .ntum-email-input-field input {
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
    .ntum-email-input-field input.has-icon {
      padding-left: 2.75rem;
    }
    .ntum-email-input-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-email-input-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-email-input-field input:read-only {
      cursor: default;
    }
    .ntum-email-input-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-email-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumEmailInputComponent implements ControlValueAccessor, Validator {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-email-input-${++nextEmailInputId}`;
  @Input() public placeholder = '';
  @Input() public autocomplete: string | null = 'email';
  @Input() public name: string | null = null;
  @Input({ transform: booleanAttribute }) public showIcon = true;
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

  protected value = '';
  protected readonly mailIcon = LucideMail;
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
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
    if (this.nativeInput) this.nativeInput.nativeElement.disabled = disabled;
    this.changeDetector.markForCheck();
  }
  public validate(control: AbstractControl): ValidationErrors | null {
    if (this.required && (control.value === null || control.value === '')) {
      return { required: true };
    }
    return Validators.email(control);
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
  }
  protected handleBlur(): void {
    if (this.trimOnBlur && !this.readOnly && !this.disabled) {
      const trimmed = this.value.trim();
      if (trimmed !== this.value) {
        this.value = trimmed;
        if (this.nativeInput) this.nativeInput.nativeElement.value = trimmed;
        this.onChange(trimmed);
      }
    }
    this.onTouched();
  }
}
