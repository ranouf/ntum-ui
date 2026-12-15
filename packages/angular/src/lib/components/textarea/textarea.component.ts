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
  OnDestroy,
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
import { FormsModule } from '@angular/forms';
import { Editor, NgxEditorComponent, NgxEditorMenuComponent, Toolbar } from 'ngx-editor';

let nextTextareaId = 0;

/** A labelled multiline field for typed Angular reactive forms. */
@Component({
  selector: 'ntum-textarea',
  standalone: true,
  imports: [FormsModule, NgxEditorComponent, NgxEditorMenuComponent],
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
      <label [attr.for]="enableRichContent ? null : id" [id]="labelId"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      @if (enableRichContent) {
        @if (editor; as richEditor) {
          <div
            class="ntum-textarea-editor"
            [class.ntum-textarea-editor--invalid]="error"
            [class.ntum-textarea-editor--disabled]="disabled || readOnly"
            role="group"
            [attr.aria-labelledby]="labelId"
            [attr.aria-invalid]="error ? 'true' : null"
            [attr.aria-describedby]="error ? errorId : null"
          >
            <ngx-editor-menu
              [editor]="richEditor"
              [toolbar]="richContentToolbar"
              [disabled]="disabled || readOnly"
            />
            <ngx-editor
              [editor]="richEditor"
              [ngModel]="value"
              [ngModelOptions]="{ standalone: true }"
              [disabled]="disabled || readOnly"
              [placeholder]="placeholder"
              (ngModelChange)="handleEditorChange($event)"
              (focusOut)="onTouched()"
            />
          </div>
        }
      } @else {
        <textarea
          #nativeTextarea
          [id]="id"
          [value]="value"
          [rows]="rows"
          [placeholder]="placeholder"
          [attr.name]="name"
          [attr.autocomplete]="autocomplete"
          [attr.maxlength]="maxLength"
          [required]="required"
          [disabled]="disabled"
          [readOnly]="readOnly"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (input)="handleInput($event)"
          (blur)="handleBlur()"
        ></textarea>
      }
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
    .ntum-textarea-field textarea:read-only {
      background: var(--ntum-surface);
      cursor: default;
    }
    .ntum-textarea-field textarea[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-textarea-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-textarea-editor {
      overflow: hidden;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
    }
    .ntum-textarea-editor:focus-within {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-textarea-editor--invalid {
      border-color: var(--ntum-danger);
    }
    .ntum-textarea-editor--disabled {
      opacity: 0.6;
      background: var(--ntum-surface);
    }
    :host ::ng-deep .ntum-textarea-editor .NgxEditor__MenuBar {
      border-bottom: 1px solid var(--ntum-border);
      background: var(--ntum-surface);
    }
    :host ::ng-deep .ntum-textarea-editor .NgxEditor__Wrapper {
      border: 0;
      border-radius: 0;
    }
    :host ::ng-deep .ntum-textarea-editor .NgxEditor {
      min-height: 12rem;
      padding: var(--ntum-space-3);
      color: var(--ntum-foreground);
      background: var(--ntum-background);
      font: inherit;
    }
  `,
})
export class NtumTextareaComponent
  implements ControlValueAccessor, Validator, OnChanges, OnDestroy
{
  @ViewChild('nativeTextarea') private nativeTextarea?: ElementRef<HTMLTextAreaElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-textarea-${++nextTextareaId}`;
  @Input() public placeholder = '';
  @Input() public name: string | null = null;
  @Input() public autocomplete: string | null = null;
  @Input({ transform: booleanAttribute }) public readOnly = false;
  @Input({ transform: booleanAttribute }) public trimOnBlur = true;
  @Input() public rows = 4;
  @Input({ transform: booleanAttribute }) public enableRichContent = false;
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
  protected editor: Editor | null = null;
  protected readonly richContentToolbar: Toolbar = [
    [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
    ['undo', 'redo'],
    ['bold', 'italic', 'underline'],
    ['ordered_list', 'bullet_list'],
    ['link'],
    ['blockquote', 'code'],
  ];
  protected onTouched: () => void = () => {};
  private readonly changeDetector = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  protected get errorId(): string {
    return `${this.id}-error`;
  }
  protected get labelId(): string {
    return `${this.id}-label`;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['enableRichContent'] || changes['id']) this.syncEditor();
    if (changes['maxLength'] || changes['enableRichContent']) this.onValidatorChange();
  }

  public ngOnDestroy(): void {
    this.editor?.destroy();
    this.editor = null;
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
    const raw = typeof control.value === 'string' ? control.value : '';
    const text = this.enableRichContent
      ? raw.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ')
      : raw;
    if (this.required && text.trim() === '') return { required: true };
    if (this.maxLength !== null && text.length > this.maxLength) {
      return { maxlength: { requiredLength: this.maxLength, actualLength: text.length } };
    }
    return null;
  }

  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.onChange(this.value);
  }
  protected handleBlur(): void {
    if (this.trimOnBlur && !this.disabled && !this.readOnly) {
      const trimmed = this.value.trim();
      if (trimmed !== this.value) {
        this.value = trimmed;
        if (this.nativeTextarea) this.nativeTextarea.nativeElement.value = trimmed;
        this.onChange(trimmed);
      }
    }
    this.onTouched();
  }
  protected handleEditorChange(value: string): void {
    this.value = value ?? '';
    this.onChange(this.value);
    this.changeDetector.markForCheck();
  }
  private syncEditor(): void {
    if (this.enableRichContent) {
      if (!this.editor) {
        this.editor = new Editor({
          attributes: {
            role: 'textbox',
            'aria-multiline': 'true',
            'aria-labelledby': this.labelId,
          },
        });
      } else {
        this.editor.view.dom.setAttribute('aria-labelledby', this.labelId);
      }
    } else {
      this.editor?.destroy();
      this.editor = null;
    }
    this.changeDetector.markForCheck();
  }
}
