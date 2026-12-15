import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChildren,
  ElementRef,
  forwardRef,
  inject,
  Input,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import {
  NTUM_RADIO_GROUP_ACCESSOR,
  NtumRadioComponent,
  NtumRadioGroupAccessor,
} from './radio.component';

let nextRadioGroupId = 0;

export interface NtumRadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** A native fieldset of radio choices for typed string form controls. */
@Component({
  selector: 'ntum-radio-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumRadioGroupComponent),
      multi: true,
    },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumRadioGroupComponent), multi: true },
    {
      provide: NTUM_RADIO_GROUP_ACCESSOR,
      useExisting: forwardRef(() => NtumRadioGroupComponent),
    },
  ],
  template: `
    <fieldset
      #nativeFieldset
      [disabled]="disabled"
      [attr.aria-invalid]="error ? 'true' : null"
      [attr.aria-describedby]="error ? errorId : null"
    >
      <legend>
        {{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </legend>
      @for (option of options; track option.value) {
        <label class="ntum-radio-option">
          <input
            #nativeRadio
            type="radio"
            [name]="name"
            [value]="option.value"
            [checked]="value === option.value"
            [disabled]="option.disabled ?? false"
            [required]="required"
            (change)="handleChange($event)"
            (blur)="onTouched()"
          />
          <span>{{ option.label }}</span>
        </label>
      }
      <ng-content />
      @if (error) {
        <p [id]="errorId" class="ntum-radio-error" role="alert">{{ error }}</p>
      }
    </fieldset>
  `,
  styles: `
    fieldset {
      display: grid;
      gap: var(--ntum-space-2);
      margin: 0;
      padding: 0;
      border: 0;
      color: var(--ntum-foreground);
      font: inherit;
    }
    legend {
      margin-bottom: var(--ntum-space-2);
      font-weight: 600;
    }
    .ntum-radio-option {
      display: flex;
      align-items: center;
      gap: var(--ntum-space-2);
      cursor: pointer;
    }
    .ntum-radio-option input {
      width: 1.125rem;
      height: 1.125rem;
      margin: 0;
      accent-color: var(--ntum-primary);
      cursor: pointer;
    }
    .ntum-radio-option input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-radio-option:has(input:disabled) {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-radio-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumRadioGroupComponent
  implements ControlValueAccessor, Validator, NtumRadioGroupAccessor
{
  @ViewChild('nativeFieldset') private nativeFieldset?: ElementRef<HTMLFieldSetElement>;
  @ViewChildren('nativeRadio') private nativeRadios?: QueryList<ElementRef<HTMLInputElement>>;
  @ContentChildren(NtumRadioComponent, { descendants: true })
  public set projectedRadios(value: QueryList<NtumRadioComponent>) {
    this.projectedChoices = value;
    this.refreshProjectedChoices();
  }
  @Input({ required: true }) public label!: string;
  @Input() public name = `ntum-radio-group-${++nextRadioGroupId}`;
  @Input() public options: readonly NtumRadioOption[] = [];
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }

  protected value: unknown = '';
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: unknown) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;
  private projectedChoices?: QueryList<NtumRadioComponent>;

  protected get errorId(): string {
    return `${this.name}-error`;
  }

  public writeValue(value: unknown): void {
    this.value = value ?? '';
    this.nativeRadios?.forEach(({ nativeElement }) => {
      nativeElement.checked = nativeElement.value === this.value;
    });
    this.refreshProjectedChoices();
    this.changeDetector.markForCheck();
  }
  public registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }
  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  public setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (this.nativeFieldset) this.nativeFieldset.nativeElement.disabled = disabled;
    this.refreshProjectedChoices();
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
    const radio = event.target as HTMLInputElement;
    if (!radio.checked) return;
    this.value = radio.value;
    this.onChange(this.value);
    this.refreshProjectedChoices();
  }

  public isDisabled(): boolean {
    return this.disabled;
  }

  public isSelected(value: unknown): boolean {
    return this.value === value;
  }

  public select(value: unknown): void {
    if (this.disabled || this.value === value) return;
    this.value = value;
    this.onChange(value);
    this.nativeRadios?.forEach(({ nativeElement }) => {
      nativeElement.checked = nativeElement.value === value;
    });
    this.refreshProjectedChoices();
    this.changeDetector.markForCheck();
  }

  public touch(): void {
    this.onTouched();
  }

  private refreshProjectedChoices(): void {
    this.projectedChoices?.forEach((choice) => choice.refreshFromGroup());
  }
}
