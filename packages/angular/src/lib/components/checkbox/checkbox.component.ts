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

let nextCheckboxId = 0;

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
      <div class="ntum-checkbox-control">
        <input
          #nativeCheckbox
          [id]="id"
          type="checkbox"
          [checked]="checked"
          [required]="required"
          [disabled]="disabled"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (change)="handleChange($event)"
          (blur)="onTouched()"
        />
        <label [for]="id"
          >{{ label }}
          @if (required) {
            <span aria-hidden="true">*</span>
          }
        </label>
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
    .ntum-checkbox-control input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-checkbox-control input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-checkbox-control label {
      cursor: pointer;
    }
    .ntum-checkbox-control input:disabled + label {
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
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-checkbox-${++nextCheckboxId}`;
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }

  protected checked = false;
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: boolean) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public writeValue(value: boolean | null): void {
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
    this.checked = (event.target as HTMLInputElement).checked;
    this.onChange(this.checked);
  }
}
