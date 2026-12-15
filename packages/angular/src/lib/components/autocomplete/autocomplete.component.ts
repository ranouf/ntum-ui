import {
  AfterContentInit,
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  ContentChildren,
  DestroyRef,
  ElementRef,
  EventEmitter,
  forwardRef,
  HostListener,
  inject,
  Input,
  OnDestroy,
  Output,
  QueryList,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, filter, Subject } from 'rxjs';

@Component({
  selector: 'ntum-autocomplete-content',
  standalone: true,
  template: '<ng-content />',
})
export class NtumAutocompleteContentComponent {}

@Component({
  selector: 'ntum-autocomplete-item',
  standalone: true,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumAutocompleteItemComponent {
  @Input() public value: unknown = null;
  @Input() public displayValue: string | null = null;
  @Input() public description: string | null = null;
  @Input() public disabled = false;
  @Output() public readonly itemSelect = new EventEmitter<unknown>();
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;
}

@Component({
  selector: 'ntum-autocomplete-empty',
  standalone: true,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumAutocompleteEmptyComponent {
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;
}

@Component({
  selector: 'ntum-autocomplete-footer',
  standalone: true,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumAutocompleteFooterComponent {
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;
}

let nextAutocompleteId = 0;

/** A free-text combobox or a projected, value-based selection control. */
@Component({
  selector: 'ntum-autocomplete',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumAutocompleteComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NtumAutocompleteComponent),
      multi: true,
    },
  ],
  template: `
    <div class="ntum-autocomplete-field">
      @if (label) {
        <label [for]="id"
          >{{ label }}
          @if (required) {
            <span aria-hidden="true">*</span>
          }
        </label>
      }
      @if (projectedMode) {
        <button
          #trigger
          class="ntum-autocomplete-trigger"
          type="button"
          [id]="id"
          [disabled]="disabled"
          [attr.aria-label]="label || placeholder || 'Select option'"
          aria-haspopup="listbox"
          [attr.aria-expanded]="open"
          [attr.aria-controls]="open ? listId : null"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          (click)="togglePanel()"
        >
          <span>{{ triggerText }}</span>
          <span aria-hidden="true">{{ open ? '▴' : '▾' }}</span>
        </button>
        @if (open) {
          <div
            #panel
            class="ntum-autocomplete-panel"
            [style.top.px]="panelTop"
            [style.left.px]="panelLeft"
            [style.width.px]="panelWidth"
          >
            <div class="ntum-autocomplete-search">
              <input
                #panelInput
                type="text"
                role="combobox"
                aria-autocomplete="list"
                [attr.aria-label]="searchPlaceholder"
                [attr.aria-expanded]="open"
                [attr.aria-controls]="listId"
                [attr.aria-activedescendant]="activeIndex >= 0 ? optionId(activeIndex) : null"
                [value]="query"
                [placeholder]="searchPlaceholder"
                (input)="handleProjectedQuery($event)"
                (keydown)="handleProjectedKeydown($event)"
                (blur)="onTouched()"
              />
              @if (query) {
                <button
                  type="button"
                  class="ntum-autocomplete-clear"
                  aria-label="Clear search"
                  (click)="clearQuery()"
                >
                  ×
                </button>
              }
            </div>
            <div
              class="ntum-autocomplete-list"
              [id]="listId"
              role="listbox"
              [attr.aria-label]="(label || placeholder || 'Options') + ' suggestions'"
              [attr.aria-multiselectable]="isMultipleMode ? 'true' : null"
            >
              @if (loading) {
                <p class="ntum-autocomplete-state" role="status">Loading…</p>
              } @else if (projectedItems.length) {
                @for (item of projectedItems; track item; let index = $index) {
                  <button
                    type="button"
                    role="option"
                    [id]="optionId(index)"
                    [disabled]="optionDisabled(item)"
                    [attr.aria-selected]="isSelected(item)"
                    [class.ntum-autocomplete-active]="index === activeIndex"
                    (mousedown)="holdFocus($event)"
                    (mouseenter)="activeIndex = index"
                    (click)="selectItem(item)"
                  >
                    <span class="ntum-autocomplete-item-text">
                      @if (item.template; as template) {
                        <ng-container [ngTemplateOutlet]="template" />
                      } @else {
                        {{ item.displayValue || item.value }}
                      }
                      @if (item.description) {
                        <small>{{ item.description }}</small>
                      }
                    </span>
                    @if (isMultipleMode && isSelected(item)) {
                      <span aria-hidden="true">✓</span>
                    }
                  </button>
                }
              } @else if (emptyState?.template; as template) {
                <ng-container [ngTemplateOutlet]="template" />
              } @else {
                <p class="ntum-autocomplete-state">No results</p>
              }
            </div>
            @if (footer?.template; as template) {
              <div class="ntum-autocomplete-footer">
                <ng-container [ngTemplateOutlet]="template" />
              </div>
            }
          </div>
        }
      } @else {
        <input
          #nativeInput
          [id]="id"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          [attr.aria-expanded]="expanded"
          [attr.aria-controls]="expanded ? listId : null"
          [attr.aria-activedescendant]="expanded ? activeOptionId : null"
          [attr.aria-invalid]="error ? 'true' : null"
          [attr.aria-describedby]="error ? errorId : null"
          [value]="value"
          [placeholder]="placeholder"
          [required]="required"
          [disabled]="disabled"
          (input)="handleInput($event)"
          (focus)="openOptions()"
          (keydown)="handleKeydown($event)"
          (blur)="handleBlur()"
        />
        @if (expanded) {
          <div
            class="ntum-autocomplete-list"
            [id]="listId"
            role="listbox"
            [attr.aria-label]="label + ' suggestions'"
          >
            @for (option of filteredOptions; track $index; let index = $index) {
              <button
                type="button"
                role="option"
                [id]="optionId(index)"
                [attr.aria-selected]="index === activeIndex"
                (mousedown)="holdFocus($event)"
                (click)="choose(option)"
              >
                {{ option }}
              </button>
            }
          </div>
        }
      }
      @if (error) {
        <p class="ntum-autocomplete-error" [id]="errorId" role="alert">{{ error }}</p>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .ntum-autocomplete-field {
      position: relative;
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-autocomplete-field label {
      font-weight: 600;
    }
    .ntum-autocomplete-field input {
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
    .ntum-autocomplete-field input:focus-visible,
    .ntum-autocomplete-trigger:focus-visible,
    .ntum-autocomplete-list button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-autocomplete-field input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-autocomplete-field input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-autocomplete-list {
      position: absolute;
      z-index: 10;
      top: 100%;
      right: 0;
      left: 0;
      max-height: 12rem;
      overflow: auto;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      box-shadow: var(--ntum-shadow);
    }
    .ntum-autocomplete-list button {
      display: block;
      width: 100%;
      padding: var(--ntum-space-2) var(--ntum-space-3);
      border: 0;
      background: transparent;
      color: var(--ntum-foreground);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .ntum-autocomplete-list button:hover,
    .ntum-autocomplete-list button.ntum-autocomplete-active,
    .ntum-autocomplete-list button[aria-selected='true'] {
      background: var(--ntum-surface);
    }
    .ntum-autocomplete-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ntum-space-3);
      width: 100%;
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .ntum-autocomplete-trigger:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-autocomplete-trigger[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-autocomplete-panel {
      position: fixed;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      max-height: calc(100vh - 16px);
      overflow: hidden;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      box-shadow: var(--ntum-shadow);
    }
    .ntum-autocomplete-search {
      display: flex;
      align-items: center;
      border-bottom: 1px solid var(--ntum-border);
      padding: var(--ntum-space-2);
    }
    .ntum-autocomplete-search input {
      min-width: 0;
      border: 0;
      outline: 0;
    }
    .ntum-autocomplete-panel .ntum-autocomplete-list {
      position: static;
      min-height: 0;
      max-height: 15rem;
      border: 0;
      box-shadow: none;
    }
    .ntum-autocomplete-panel .ntum-autocomplete-list button {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ntum-space-2);
    }
    .ntum-autocomplete-panel .ntum-autocomplete-list button:disabled {
      cursor: not-allowed;
      opacity: 0.55;
    }
    .ntum-autocomplete-item-text {
      display: grid;
      min-width: 0;
      gap: 0.125rem;
    }
    .ntum-autocomplete-item-text small {
      color: var(--ntum-muted);
    }
    .ntum-autocomplete-clear {
      border: 0;
      background: transparent;
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-autocomplete-state {
      margin: 0;
      padding: var(--ntum-space-3);
    }
    .ntum-autocomplete-footer {
      border-top: 1px solid var(--ntum-border);
      padding: var(--ntum-space-2);
    }
    .ntum-autocomplete-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumAutocompleteComponent
  implements AfterContentInit, OnDestroy, ControlValueAccessor, Validator
{
  @ViewChild('nativeInput') private nativeInput?: ElementRef<HTMLInputElement>;
  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  @ViewChild('panelInput') private panelInput?: ElementRef<HTMLInputElement>;
  @ContentChild(NtumAutocompleteContentComponent)
  private content?: NtumAutocompleteContentComponent;
  @ContentChild(NtumAutocompleteEmptyComponent)
  protected emptyState?: NtumAutocompleteEmptyComponent;
  @ContentChild(NtumAutocompleteFooterComponent) protected footer?: NtumAutocompleteFooterComponent;
  @ContentChildren(NtumAutocompleteItemComponent, { descendants: true })
  private items?: QueryList<NtumAutocompleteItemComponent>;
  @Input() public label = '';
  @Input() public id = `ntum-autocomplete-${++nextAutocompleteId}`;
  @Input() public placeholder = '';
  @Input() public searchPlaceholder = 'Search';
  @Input() public options: readonly string[] = [];
  @Input() public error: string | null = null;
  @Input() public disabled = false;
  @Input() public loading = false;
  @Input({ transform: booleanAttribute }) public multiple = false;
  @Input({ transform: booleanAttribute }) public closeOnSelect = false;
  @Input() public maxItemSelected: number | null = null;
  @Output() public readonly queryChange = new EventEmitter<string>();
  @Input({ transform: booleanAttribute }) public set required(value: boolean) {
    this.isRequired = value;
    this.onValidatorChange();
  }
  public get required(): boolean {
    return this.isRequired;
  }

  protected value = '';
  protected open = false;
  protected activeIndex = 0;
  protected query = '';
  protected panelTop = 0;
  protected panelLeft = 0;
  protected panelWidth = 240;
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly queryInput = new Subject<string>();
  private selectedValue: unknown = null;
  private readonly onDocumentScroll = (): void => this.positionPanel();
  private onChange: (value: unknown) => void = () => {};
  protected onTouched: () => void = () => {};
  private onValidatorChange: () => void = () => {};
  private isRequired = false;

  public constructor() {
    this.queryInput
      .pipe(
        debounceTime(300),
        filter((query) => query.length > 0),
        takeUntilDestroyed(),
      )
      .subscribe((query) => this.queryChange.emit(query));
  }

  public ngAfterContentInit(): void {
    this.items?.changes.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.activeIndex = this.projectedItems.findIndex((item) => !this.optionDisabled(item));
      this.changeDetector.markForCheck();
    });
  }

  public ngOnDestroy(): void {
    if (typeof document !== 'undefined')
      document.removeEventListener('scroll', this.onDocumentScroll, true);
  }

  protected get projectedMode(): boolean {
    return !!this.content || !!this.items?.length;
  }
  protected get projectedItems(): readonly NtumAutocompleteItemComponent[] {
    return this.items?.toArray() ?? [];
  }
  protected get isMultipleMode(): boolean {
    return this.multiple || Array.isArray(this.selectedValue);
  }
  protected get triggerText(): string {
    const fallback = this.placeholder || this.label || 'Select option';
    if (this.isMultipleMode) {
      const count = Array.isArray(this.selectedValue) ? this.selectedValue.length : 0;
      return count ? `${fallback} (${count})` : fallback;
    }
    if (
      this.selectedValue === null ||
      this.selectedValue === undefined ||
      this.selectedValue === ''
    )
      return fallback;
    const item = this.projectedItems.find((entry) => Object.is(entry.value, this.selectedValue));
    return item?.displayValue || String(this.selectedValue);
  }

  protected get filteredOptions(): readonly string[] {
    const query = this.value.toLocaleLowerCase();
    return this.options.filter((option) => option.toLocaleLowerCase().includes(query));
  }
  protected get expanded(): boolean {
    return this.open && this.filteredOptions.length > 0;
  }
  protected get listId(): string {
    return `${this.id}-list`;
  }
  protected get errorId(): string {
    return `${this.id}-error`;
  }
  protected get activeOptionId(): string {
    return this.optionId(this.activeIndex);
  }
  protected optionId(index: number): string {
    return `${this.id}-option-${index}`;
  }

  public writeValue(value: unknown): void {
    this.selectedValue = value;
    this.value = typeof value === 'string' ? value : '';
    if (this.nativeInput) this.nativeInput.nativeElement.value = this.value;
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
    if (disabled && this.open) this.closePanel();
    if (this.nativeInput) this.nativeInput.nativeElement.disabled = disabled;
    this.changeDetector.markForCheck();
  }
  public validate(control: AbstractControl): ValidationErrors | null {
    const value: unknown = control.value;
    return this.required &&
      (value === null ||
        value === undefined ||
        value === '' ||
        (Array.isArray(value) && value.length === 0))
      ? { required: true }
      : null;
  }
  public registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.selectedValue = this.value;
    this.activeIndex = 0;
    this.open = true;
    this.onChange(this.value);
  }
  protected openOptions(): void {
    if (!this.disabled) this.open = true;
  }
  protected handleBlur(): void {
    this.open = false;
    this.onTouched();
  }
  protected handleKeydown(event: KeyboardEvent): void {
    const options = this.filteredOptions;
    if (event.key === 'Escape') {
      this.open = false;
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (options.length === 0) return;
      event.preventDefault();
      if (!this.open) {
        this.open = true;
        this.activeIndex = event.key === 'ArrowDown' ? 0 : options.length - 1;
      } else
        this.activeIndex =
          (this.activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + options.length) %
          options.length;
      return;
    }
    if (event.key === 'Enter' && this.expanded) {
      event.preventDefault();
      this.choose(options[this.activeIndex]);
    }
  }
  protected holdFocus(event: MouseEvent): void {
    event.preventDefault();
  }
  protected choose(option: string): void {
    this.value = option;
    this.selectedValue = option;
    this.onChange(option);
    this.open = false;
    if (this.nativeInput) this.nativeInput.nativeElement.value = option;
  }

  protected togglePanel(): void {
    if (this.disabled) return;
    if (this.open) {
      this.closePanel();
      return;
    }
    this.open = true;
    this.activeIndex = this.projectedItems.findIndex((item) => !this.optionDisabled(item));
    this.positionPanel();
    if (typeof document !== 'undefined')
      document.addEventListener('scroll', this.onDocumentScroll, true);
    requestAnimationFrame(() => {
      this.positionPanel();
      this.panelInput?.nativeElement.focus();
    });
  }

  protected handleProjectedQuery(event: Event): void {
    this.query = (event.target as HTMLInputElement).value;
    this.activeIndex = this.projectedItems.findIndex((item) => !this.optionDisabled(item));
    this.publishQuery(this.query);
    if (!this.isMultipleMode && this.selectedValue !== null) {
      this.selectedValue = null;
      this.onChange(null);
    }
  }

  protected handleProjectedKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closePanel();
      this.trigger?.nativeElement.focus();
      return;
    }
    if (event.key === 'Tab') {
      this.closePanel();
      return;
    }
    const enabled = this.projectedItems
      .map((item, index) => (this.optionDisabled(item) ? -1 : index))
      .filter((index) => index >= 0);
    if (!enabled.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const current = enabled.indexOf(this.activeIndex);
      this.activeIndex =
        enabled[(current + (event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length];
    } else if (event.key === 'Enter' && this.activeIndex >= 0) {
      event.preventDefault();
      const item = this.projectedItems[this.activeIndex];
      if (item) this.selectItem(item);
    }
  }

  protected optionDisabled(item: NtumAutocompleteItemComponent): boolean {
    if (item.disabled) return true;
    if (
      !this.isMultipleMode ||
      this.maxItemSelected === null ||
      this.maxItemSelected < 0 ||
      this.isSelected(item)
    )
      return false;
    return this.selectedValues.length >= this.maxItemSelected;
  }

  protected isSelected(item: NtumAutocompleteItemComponent): boolean {
    return this.isMultipleMode
      ? this.selectedValues.some((value) => Object.is(value, item.value))
      : Object.is(this.selectedValue, item.value);
  }

  protected selectItem(item: NtumAutocompleteItemComponent): void {
    if (this.optionDisabled(item)) return;
    item.itemSelect.emit(item.value);
    if (this.isMultipleMode) {
      const next = this.selectedValues.filter((value) => !Object.is(value, item.value));
      if (next.length === this.selectedValues.length) next.push(item.value);
      this.selectedValue = next;
      this.onChange(next);
      this.query = '';
      this.publishQuery('');
      this.activeIndex = this.projectedItems.findIndex((entry) => !this.optionDisabled(entry));
      if (this.closeOnSelect) this.closePanel();
      else requestAnimationFrame(() => this.panelInput?.nativeElement.focus());
    } else {
      this.selectedValue = item.value;
      this.onChange(item.value);
      this.query = '';
      this.publishQuery('');
      this.closePanel();
    }
    this.onTouched();
  }

  protected clearQuery(): void {
    this.query = '';
    this.publishQuery('');
    if (!this.isMultipleMode) {
      this.selectedValue = null;
      this.onChange(null);
    }
    this.activeIndex = this.projectedItems.findIndex((item) => !this.optionDisabled(item));
    this.panelInput?.nativeElement.focus();
  }

  private get selectedValues(): unknown[] {
    return Array.isArray(this.selectedValue) ? this.selectedValue : [];
  }

  private publishQuery(query: string): void {
    this.queryInput.next(query);
    if (!query) this.queryChange.emit('');
  }

  private closePanel(): void {
    this.open = false;
    this.activeIndex = -1;
    if (typeof document !== 'undefined')
      document.removeEventListener('scroll', this.onDocumentScroll, true);
    this.onTouched();
  }

  private positionPanel(): void {
    const trigger = this.trigger?.nativeElement;
    if (!trigger || typeof window === 'undefined') return;
    const rect = trigger.getBoundingClientRect();
    const padding = 8;
    this.panelWidth = Math.min(Math.max(rect.width, 240), window.innerWidth - padding * 2);
    this.panelLeft = Math.max(
      padding,
      Math.min(rect.left, window.innerWidth - this.panelWidth - padding),
    );
    const panelHeight = Math.min(
      this.panel?.nativeElement.getBoundingClientRect().height || 320,
      window.innerHeight - padding * 2,
    );
    const spaceBelow = window.innerHeight - rect.bottom - padding;
    const spaceAbove = rect.top - padding;
    if (spaceBelow >= panelHeight) this.panelTop = rect.bottom + padding;
    else if (spaceAbove >= panelHeight) this.panelTop = rect.top - panelHeight - padding;
    else this.panelTop = Math.max(padding, window.innerHeight - panelHeight - padding);
  }

  @HostListener('document:pointerdown', ['$event'])
  protected handleOutsidePointer(event: PointerEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node)) this.closePanel();
  }

  @HostListener('window:resize')
  protected handleResize(): void {
    if (this.open) this.positionPanel();
  }
}
