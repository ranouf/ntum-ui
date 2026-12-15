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
import { LucideX } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';

let nextFileUploadId = 0;

/** A native file picker with an array of File objects as its form value. */
@Component({
  selector: 'ntum-file-upload',
  standalone: true,
  imports: [NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumFileUploadComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumFileUploadComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-file-upload-field">
      <label [for]="id"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <input
        #nativeInput
        [id]="id"
        type="file"
        [attr.accept]="accept"
        [multiple]="multiple"
        [required]="required"
        [disabled]="disabled"
        [attr.aria-invalid]="error ? 'true' : null"
        [attr.aria-describedby]="error ? errorId : null"
        (change)="handleChange($event)"
        (blur)="onTouched()"
      />
      @if (files.length) {
        <ul class="ntum-file-upload-list" aria-label="Selected files">
          @for (file of files; track $index) {
            <li>{{ file.name }}</li>
          }
        </ul>
        <ntum-button
          [variant]="outlineVariant"
          [icon]="clearIcon"
          [disabled]="disabled"
          (click)="clear()"
          >Clear files</ntum-button
        >
      }
      @if (error) {
        <p class="ntum-file-upload-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-file-upload-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-file-upload-field label {
      font-weight: 600;
    }
    .ntum-file-upload-field input {
      box-sizing: border-box;
      width: 100%;
      min-height: var(--ntum-control-height);
      padding: var(--ntum-space-2) var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-file-upload-field input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-file-upload-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-file-upload-list {
      margin: 0;
      padding-left: var(--ntum-space-5);
    }
    .ntum-file-upload-field ntum-button {
      justify-self: start;
    }
    .ntum-file-upload-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-file-upload-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumFileUploadComponent implements ControlValueAccessor, Validator, OnChanges {
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected readonly clearIcon = LucideX;
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-file-upload-${++nextFileUploadId}`;
  @Input() public accept: string | null = null;
  @Input({ transform: booleanAttribute }) public multiple = false;
  @Input() public maxFiles: number | null = null;
  @Input() public maxSizeBytes: number | null = null;
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }

  protected files: readonly File[] = [];
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: readonly File[]) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['maxFiles'] || changes['maxSizeBytes']) this.onValidatorChange();
  }
  public writeValue(value: readonly File[] | null): void {
    this.files = value ?? [];
    if (!this.files.length && this.nativeInput) this.nativeInput.nativeElement.value = '';
    this.changeDetector.markForCheck();
  }
  public registerOnChange(fn: (value: readonly File[]) => void): void {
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
    const files = (control.value ?? []) as readonly File[];
    if (this.required && files.length === 0) return { required: true };
    if (this.maxFiles !== null && files.length > this.maxFiles) {
      return { maxFiles: { max: this.maxFiles, actual: files.length } };
    }
    const oversized = files.find(
      (file) => this.maxSizeBytes !== null && file.size > this.maxSizeBytes,
    );
    if (oversized) {
      return {
        maxSizeBytes: { max: this.maxSizeBytes, actual: oversized.size, file: oversized.name },
      };
    }
    return null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  protected handleChange(event: Event): void {
    this.files = Array.from((event.target as HTMLInputElement).files ?? []);
    this.onChange(this.files);
  }
  protected clear(): void {
    this.files = [];
    if (this.nativeInput) this.nativeInput.nativeElement.value = '';
    this.onChange([]);
    this.onTouched();
  }
}
