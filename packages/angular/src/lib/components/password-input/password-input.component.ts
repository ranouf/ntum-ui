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
import { LucideEye, LucideEyeOff } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';

let nextPasswordInputId = 0;

/** A native password field with an accessible visibility control. */
@Component({
  selector: 'ntum-password-input',
  standalone: true,
  imports: [NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumPasswordInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumPasswordInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-password-input-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <div class="ntum-password-input-control">
        <input
          #nativeInput
          [id]="id"
          [type]="visible ? 'text' : 'password'"
          [attr.autocomplete]="autocomplete"
          [attr.name]="name"
          [class.has-toggle]="showToggle"
          [value]="value"
          [placeholder]="placeholder"
          [attr.minlength]="minLength"
          [required]="required"
          [disabled]="disabled"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (input)="handleInput($event)"
          (blur)="onTouched()"
        />
        @if (showToggle) {
          <ntum-button
            class="ntum-password-input-toggle"
            [variant]="outlineVariant"
            [size]="smallSize"
            [icon]="visible ? eyeOffIcon : eyeIcon"
            [label]="visible ? 'Hide password' : 'Show password'"
            [ariaPressed]="visible"
            [disabled]="disabled"
            (click)="toggleVisibility()"
          />
        }
      </div>
      @if (error) {
        <p class="ntum-password-input-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-password-input-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-password-input-field label {
      font-weight: 600;
    }
    .ntum-password-input-control {
      position: relative;
      min-width: 0;
    }
    .ntum-password-input-control input {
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
    .ntum-password-input-control input.has-toggle {
      padding-right: calc(var(--ntum-control-height-small) + var(--ntum-space-3));
    }
    .ntum-password-input-toggle {
      position: absolute;
      top: 50%;
      right: var(--ntum-space-1);
      transform: translateY(-50%);
    }
    .ntum-password-input-control input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-password-input-control input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-password-input-control input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-password-input-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumPasswordInputComponent implements ControlValueAccessor, Validator, OnChanges {
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-password-input-${++nextPasswordInputId}`;
  @Input() public placeholder = '';
  @Input() public name: string | null = null;
  @Input({ transform: booleanAttribute }) public showToggle = true;
  @Input() public autocomplete: 'current-password' | 'new-password' | 'off' = 'current-password';
  @Input() public minLength: number | null = null;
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
  protected visible = false;
  protected readonly eyeIcon = LucideEye;
  protected readonly eyeOffIcon = LucideEyeOff;
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected readonly smallSize = NtumButtonSize.Small;
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['minLength']) this.onValidatorChange();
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
    const value = (control.value ?? '') as string;
    if (this.required && value === '') return { required: true };
    if (value !== '' && this.minLength !== null && value.length < this.minLength) {
      return { minlength: { requiredLength: this.minLength, actualLength: value.length } };
    }
    return null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
  }
  protected toggleVisibility(): void {
    if (this.disabled) return;
    this.visible = !this.visible;
  }
}
