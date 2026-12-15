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

let nextSwitchId = 0;

export type NtumSwitchVariant = 'default' | 'setting';

/** A native checkbox presented as a switch for typed boolean form controls. */
@Component({
  selector: 'ntum-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NtumSwitchComponent), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumSwitchComponent), multi: true },
  ],
  template: `
    <div class="ntum-switch-field">
      <div class="ntum-switch-control" [attr.data-variant]="variant">
        <input
          #nativeSwitch
          [id]="id"
          [attr.name]="name"
          type="checkbox"
          role="switch"
          [checked]="checked"
          [required]="required"
          [disabled]="disabled"
          [attr.aria-label]="hideLabel ? label : null"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (change)="handleChange($event)"
          (blur)="onTouched()"
        />
        @if (!hideLabel) {
          <label [for]="id"
            >{{ label }}
            @if (required) {
              <span aria-hidden="true">*</span>
            }
          </label>
        }
      </div>
      @if (error) {
        <p class="ntum-switch-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-switch-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-switch-control {
      display: flex;
      align-items: center;
      gap: var(--ntum-space-2);
    }
    .ntum-switch-control[data-variant='setting'] {
      justify-content: space-between;
      min-height: var(--ntum-control-height);
      padding: var(--ntum-space-2) var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
    }
    .ntum-switch-control[data-variant='setting'] input {
      order: 2;
    }
    .ntum-switch-control[data-variant='setting'] label {
      order: 1;
      font-weight: 600;
    }
    .ntum-switch-control input {
      appearance: none;
      position: relative;
      width: 2.5rem;
      height: 1.5rem;
      margin: 0;
      border: 1px solid var(--ntum-border);
      border-radius: 999px;
      background: var(--ntum-secondary);
      cursor: pointer;
    }
    .ntum-switch-control input::before {
      content: '';
      position: absolute;
      top: 0.1875rem;
      left: 0.1875rem;
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      background: var(--ntum-background);
      transition: transform var(--ntum-transition);
    }
    .ntum-switch-control input:checked {
      background: var(--ntum-primary);
    }
    .ntum-switch-control input:checked::before {
      transform: translateX(1rem);
    }
    .ntum-switch-control input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-switch-control input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-switch-control label {
      cursor: pointer;
    }
    .ntum-switch-control input:disabled + label {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-switch-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumSwitchComponent implements ControlValueAccessor, Validator {
  @ViewChild('nativeSwitch') private nativeSwitch?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-switch-${++nextSwitchId}`;
  @Input() public name: string | null = null;
  @Input() public variant: NtumSwitchVariant = 'default';
  @Input({ transform: booleanAttribute }) public hideLabel = false;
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
    if (this.nativeSwitch) this.nativeSwitch.nativeElement.checked = this.checked;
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
    if (this.nativeSwitch) this.nativeSwitch.nativeElement.disabled = disabled;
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
