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
} from '@angular/forms';

let nextSelectId = 0;

export interface NtumSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** A native single-select field for typed string reactive form controls. */
@Component({
  selector: 'ntum-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NtumSelectComponent), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumSelectComponent), multi: true },
  ],
  template: `
    <div class="ntum-select-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <select
        #nativeSelect
        [id]="id"
        [value]="value"
        [required]="required"
        [disabled]="disabled"
        [attr.aria-invalid]="error ? 'true' : null"
        [attr.aria-describedby]="error ? errorId : null"
        (change)="handleChange($event)"
        (blur)="onTouched()"
      >
        <option value="" [selected]="value === ''">{{ placeholder }}</option>
        @for (option of options; track option.value) {
          <option
            [value]="option.value"
            [selected]="option.value === value"
            [disabled]="option.disabled ?? false"
          >
            {{ option.label }}
          </option>
        }
      </select>
      @if (error) {
        <p class="ntum-select-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-select-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-select-field label {
      font-weight: 600;
    }
    .ntum-select-field select {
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
    .ntum-select-field select:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-select-field select:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-select-field select[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-select-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumSelectComponent implements ControlValueAccessor, Validator {
  @ViewChild('nativeSelect') private nativeSelect?: ElementRef<HTMLSelectElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-select-${++nextSelectId}`;
  @Input() public options: readonly NtumSelectOption[] = [];
  @Input() public placeholder = 'Select an option';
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
    if (this.nativeSelect) this.nativeSelect.nativeElement.value = this.value;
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
    if (this.nativeSelect) this.nativeSelect.nativeElement.disabled = disabled;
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
  protected handleChange(event: Event): void {
    this.value = (event.target as HTMLSelectElement).value;
    this.onChange(this.value);
  }
}
