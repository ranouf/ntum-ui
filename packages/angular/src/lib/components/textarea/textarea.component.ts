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

let nextTextareaId = 0;

/** A labelled multiline field for typed Angular reactive forms. */
@Component({
  selector: 'ntum-textarea',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumTextareaComponent),
      multi: true,
    },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NtumTextareaComponent), multi: true },
  ],
  template: `
    <div class="ntum-textarea-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <textarea
        #nativeTextarea
        [id]="id"
        [value]="value"
        [rows]="rows"
        [placeholder]="placeholder"
        [attr.maxlength]="maxLength"
        [required]="required"
        [disabled]="disabled"
        [attr.aria-invalid]="error ? 'true' : null"
        [attr.aria-describedby]="error ? errorId : null"
        (input)="handleInput($event)"
        (blur)="onTouched()"
      ></textarea>
      @if (error) {
        <p class="ntum-textarea-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-textarea-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-textarea-field label {
      font-weight: 600;
    }
    .ntum-textarea-field textarea {
      box-sizing: border-box;
      width: 100%;
      min-height: var(--ntum-control-height);
      padding: var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
      resize: vertical;
    }
    .ntum-textarea-field textarea:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-textarea-field textarea:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-textarea-field textarea[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-textarea-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumTextareaComponent implements ControlValueAccessor, Validator {
  @ViewChild('nativeTextarea') private nativeTextarea?: ElementRef<HTMLTextAreaElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-textarea-${++nextTextareaId}`;
  @Input() public placeholder = '';
  @Input() public rows = 4;
  @Input() public maxLength: number | null = null;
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
    if (this.nativeTextarea) this.nativeTextarea.nativeElement.value = this.value;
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
    if (this.nativeTextarea) this.nativeTextarea.nativeElement.disabled = disabled;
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

  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.onChange(this.value);
  }
}
