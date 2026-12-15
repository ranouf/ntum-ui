import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  forwardRef,
  inject,
  InjectionToken,
  Input,
  Output,
  EventEmitter,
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

let nextCheckboxId = 0;

export interface NtumCheckboxGroupAccessor {
  isDisabled(): boolean;
  isSelected(value: unknown): boolean;
  toggle(value: unknown): void;
  touch(): void;
}

export const NTUM_CHECKBOX_GROUP_ACCESSOR = new InjectionToken<NtumCheckboxGroupAccessor>(
  'NTUM_CHECKBOX_GROUP_ACCESSOR',
);

/** A native checkbox for typed boolean reactive form controls. */
@Component({
  selector: 'ntum-checkbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumCheckboxComponent),
      multi: true,
    },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumCheckboxComponent), multi: true },
  ],
  template: `
    <div class="ntum-checkbox-field">
      <div class="ntum-checkbox-control" [class.ntum-checkbox-control--icon-only]="iconOnly">
        <input
          #nativeCheckbox
          [id]="id"
          type="checkbox"
          [checked]="checkboxGroup ? checkboxGroup.isSelected(value) : checked"
          [indeterminate]="indeterminate"
          [required]="required"
          [disabled]="disabled || checkboxGroup?.isDisabled()"
          [attr.aria-label]="iconOnly ? label : null"
          [attr.aria-invalid]="error || invalid ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (change)="handleChange($event)"
          (blur)="handleBlur()"
        />
        @if (!iconOnly) {
          <label [for]="id"
            ><ng-content>{{ label }}</ng-content>
            @if (required) {
              <span aria-hidden="true"> *</span>
            }
          </label>
        }
      </div>
      @if (error) {
        <p class="ntum-checkbox-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-checkbox-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-checkbox-control {
      display: flex;
      align-items: center;
      gap: var(--ntum-space-2);
    }
    .ntum-checkbox-control input {
      width: 1.125rem;
      height: 1.125rem;
      margin: 0;
      accent-color: var(--ntum-primary);
      cursor: pointer;
    }
    .ntum-checkbox-control--icon-only {
      min-width: 2.5rem;
      min-height: 2.5rem;
      justify-content: center;
    }
    .ntum-checkbox-control input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-checkbox-control input[aria-invalid='true'] {
      outline: 1px solid var(--ntum-danger);
    }
    .ntum-checkbox-control input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-checkbox-control label {
      cursor: pointer;
    }
    .ntum-checkbox-control:has(input:disabled) label {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-checkbox-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumCheckboxComponent implements ControlValueAccessor, Validator {
  @ViewChild('nativeCheckbox') private nativeCheckbox?: ElementRef<HTMLInputElement>;
  @Input() public label = '';
  @Input() public id = `ntum-checkbox-${++nextCheckboxId}`;
  @Input() public error: string | null = null;
  @Input() public invalid = false;
  @Input() public indeterminate = false;
  @Input() public iconOnly = false;
  @Input() public checked = false;
  @Input() public value: unknown = null;
  @Input() public disabled = false;
  @Output() public readonly checkedChange = new EventEmitter<boolean>();
  @Output() public readonly blurred = new EventEmitter<void>();
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }

  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  protected readonly checkboxGroup = inject(NTUM_CHECKBOX_GROUP_ACCESSOR, { optional: true });
  private onChange: (value: boolean) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public writeValue(value: boolean | null): void {
    if (this.checkboxGroup) return;
    this.checked = value ?? false;
    if (this.nativeCheckbox) this.nativeCheckbox.nativeElement.checked = this.checked;
    this.changeDetector.markForCheck();
  }

  public registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }
  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  public setDisabledState(disabled: boolean): void {
    if (this.checkboxGroup) return;
    this.disabled = disabled;
    if (this.nativeCheckbox) this.nativeCheckbox.nativeElement.disabled = disabled;
    this.changeDetector.markForCheck();
  }

  public validate(control: AbstractControl): ValidationErrors | null {
    return this.required && control.value !== true ? { required: true } : null;
  }

  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  protected handleChange(event: Event): void {
    if (this.checkboxGroup) {
      this.checkboxGroup.toggle(this.value);
      this.checkboxGroup.touch();
      this.indeterminate = false;
      this.checkedChange.emit(this.checkboxGroup.isSelected(this.value));
      return;
    }
    this.checked = (event.target as HTMLInputElement).checked;
    this.indeterminate = false;
    this.checkedChange.emit(this.checked);
    this.onChange(this.checked);
  }

  protected handleBlur(): void {
    this.blurred.emit();
    this.checkboxGroup?.touch();
    this.onTouched();
  }

  public refreshFromGroup(): void {
    if (!this.checkboxGroup || !this.nativeCheckbox) return;
    this.nativeCheckbox.nativeElement.checked = this.checkboxGroup.isSelected(this.value);
    this.nativeCheckbox.nativeElement.disabled = this.disabled || this.checkboxGroup.isDisabled();
    this.changeDetector.markForCheck();
  }
}
