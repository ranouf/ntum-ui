import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  ContentChildren,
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
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface NtumDropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

@Component({
  selector: 'ntum-dropdown-trigger',
  standalone: true,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumDropdownTriggerComponent {
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;
}

@Component({
  selector: 'ntum-dropdown-header',
  standalone: true,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumDropdownHeaderComponent {
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;
}

@Component({
  selector: 'ntum-dropdown-item',
  standalone: true,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumDropdownItemComponent {
  @Input() public value: unknown = null;
  @Input() public label: string | null = null;
  @Input() public disabled = false;
  @Output() public readonly itemSelect = new EventEmitter<unknown>();
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;
}

@Component({
  selector: 'ntum-dropdown-content',
  standalone: true,
  template: '<ng-content />',
})
export class NtumDropdownContentComponent {
  @ContentChild(NtumDropdownHeaderComponent) public header?: NtumDropdownHeaderComponent;
  @ContentChildren(NtumDropdownItemComponent, { descendants: true })
  public items?: QueryList<NtumDropdownItemComponent>;
}

let nextDropdownId = 0;

/** Button-triggered single-choice listbox with keyboard navigation. */
@Component({
  selector: 'ntum-dropdown',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumDropdownComponent),
      multi: true,
    },
  ],
  template: `
    <div
      class="ntum-dropdown"
      [class.ntum-dropdown-full-width]="fullWidth"
      [class.ntum-dropdown-compact]="compact"
    >
      <button
        #trigger
        [id]="triggerId"
        type="button"
        class="ntum-dropdown-trigger"
        [disabled]="disabled"
        aria-haspopup="listbox"
        [attr.aria-expanded]="open"
        [attr.aria-controls]="listId"
        [attr.aria-label]="label || placeholder"
        (click)="toggleOpen()"
        (keydown.arrowdown)="openFromKey($event, false)"
        (keydown.arrowup)="openFromKey($event, true)"
      >
        @if (projectedTrigger?.template; as template) {
          <ng-container
            [ngTemplateOutlet]="template"
            [ngTemplateOutletContext]="{ open: open, selectedCount: selectedCount }"
          />
        } @else {
          {{ selectedLabel || placeholder }}
        }
      </button>
      <div
        #panel
        class="ntum-dropdown-list"
        [hidden]="!open"
        [id]="listId"
        role="listbox"
        [attr.aria-label]="label || placeholder"
        [attr.aria-multiselectable]="multiple ? 'true' : null"
        [style.left.px]="panelLeft"
        [style.top.px]="panelTop"
        [style.min-width.px]="panelWidth"
        (keydown)="handleKeydown($event)"
      >
        @if (projectedContent?.header?.template; as template) {
          <div class="ntum-dropdown-header"><ng-container [ngTemplateOutlet]="template" /></div>
        }
        @if (projectedContent) {
          @for (item of projectedItems; track item) {
            <button
              type="button"
              role="option"
              tabindex="-1"
              [disabled]="itemDisabled(item)"
              [attr.aria-selected]="isSelected(item.value)"
              (click)="chooseItem(item)"
            >
              @if (item.template; as template) {
                <ng-container [ngTemplateOutlet]="template" />
              } @else {
                {{ item.label || item.value }}
              }
              @if (multiple && isSelected(item.value)) {
                <span aria-hidden="true">✓</span>
              }
            </button>
          }
        } @else {
          @for (option of options; track option.value) {
            <button
              type="button"
              role="option"
              tabindex="-1"
              [attr.aria-selected]="option.value === value"
              [disabled]="option.disabled"
              (click)="choose(option)"
            >
              {{ option.label }}
            </button>
          }
        }
      </div>
    </div>
  `,
  styles: `
    .ntum-dropdown {
      display: inline-block;
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-dropdown-full-width {
      display: block;
    }
    .ntum-dropdown-trigger,
    .ntum-dropdown-list button {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-dropdown-trigger {
      min-width: 10rem;
      border-radius: var(--ntum-radius);
      text-align: left;
    }
    .ntum-dropdown-compact .ntum-dropdown-trigger {
      min-width: 5rem;
      padding: 0 var(--ntum-space-2);
      text-align: center;
    }
    .ntum-dropdown-full-width .ntum-dropdown-trigger {
      width: 100%;
    }
    .ntum-dropdown-list {
      position: fixed;
      z-index: var(--ntum-z-dropdown);
      max-width: calc(100vw - 16px);
      max-height: min(20rem, 60vh);
      overflow-y: auto;
      padding: var(--ntum-space-1);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-dropdown-header {
      padding: var(--ntum-space-2) var(--ntum-space-3);
      border-bottom: 1px solid var(--ntum-border);
    }
    .ntum-dropdown-list[hidden] {
      display: none;
    }
    .ntum-dropdown-list[hidden] {
      display: none;
    }
    .ntum-dropdown-list button {
      display: block;
      width: 100%;
      border: 0;
      text-align: left;
    }
    .ntum-dropdown-list button:hover:not(:disabled),
    .ntum-dropdown-list button[aria-selected='true'] {
      background: var(--ntum-surface);
    }
    .ntum-dropdown-list button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-dropdown button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumDropdownComponent implements ControlValueAccessor, OnDestroy {
  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  @ContentChild(NtumDropdownTriggerComponent)
  protected projectedTrigger?: NtumDropdownTriggerComponent;
  @ContentChild(NtumDropdownContentComponent)
  protected projectedContent?: NtumDropdownContentComponent;
  @Input() public label = '';
  @Input() public id = `ntum-dropdown-${++nextDropdownId}`;
  @Input() public triggerId: string | null = null;
  @Input() public options: readonly NtumDropdownOption[] = [];
  @Input() public placeholder = 'Choose an option';
  @Input() public value = '';
  @Input() public multiple = false;
  @Input() public closeOnSelect = true;
  @Input() public maxItemSelected: number | null = null;
  @Input() public fullWidth = false;
  @Input() public compact = false;
  @Input() public showSelectedCount = true;
  @Input() public disabled = false;
  @Output() public readonly valueChange = new EventEmitter<string>();
  @Output() public readonly selectionChange = new EventEmitter<unknown>();
  protected open = false;
  protected panelLeft = 0;
  protected panelTop = 0;
  protected panelWidth = 0;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private formValue: unknown = null;
  private onChange: (value: unknown) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly reposition = (): void => this.positionPanel();

  protected get listId(): string {
    return `${this.id}-list`;
  }
  protected get selectedLabel(): string | undefined {
    if (this.multiple) {
      return this.showSelectedCount && this.selectedCount
        ? `${this.placeholder} (${this.selectedCount})`
        : this.placeholder;
    }
    if (this.projectedContent) {
      const item = this.projectedItems.find((candidate) => this.isSelected(candidate.value));
      return item?.label ?? (this.formValue == null ? this.placeholder : String(this.formValue));
    }
    return this.options.find((option) => option.value === this.value)?.label;
  }
  protected get projectedItems(): NtumDropdownItemComponent[] {
    return this.projectedContent?.items?.toArray() ?? [];
  }
  protected get selectedCount(): number {
    return Array.isArray(this.formValue) ? this.formValue.length : 0;
  }
  public writeValue(value: unknown): void {
    this.formValue = this.multiple
      ? Array.isArray(value)
        ? value
        : value == null
          ? []
          : [value]
      : value;
    if (!this.projectedContent && typeof value === 'string') this.value = value;
    this.cdr.markForCheck();
  }
  public registerOnChange(callback: (value: unknown) => void): void {
    this.onChange = callback;
  }
  public registerOnTouched(callback: () => void): void {
    this.onTouched = callback;
  }
  public setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) this.close(false);
    this.cdr.markForCheck();
  }
  protected toggleOpen(): void {
    if (this.disabled) return;
    this.open = !this.open;
    if (this.open) {
      this.bindPositioning();
      this.schedulePanelPosition();
      this.focusOption(false);
    } else {
      this.unbindPositioning();
      this.onTouched();
    }
  }
  protected openFromKey(event: Event, last: boolean): void {
    if (this.disabled) return;
    event.preventDefault();
    if (!this.open) {
      this.open = true;
      this.bindPositioning();
      this.schedulePanelPosition();
    }
    this.focusOption(last);
  }
  protected handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close(true);
      return;
    }
    if (event.key === 'Tab') {
      this.close(false);
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const options = this.enabledOptions();
    if (!options.length) return;
    const current = options.indexOf(event.target as HTMLButtonElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? options.length - 1
          : (current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[next]?.focus();
  }
  protected choose(option: NtumDropdownOption): void {
    if (option.disabled) return;
    this.value = option.value;
    this.formValue = option.value;
    this.valueChange.emit(option.value);
    this.selectionChange.emit(option.value);
    this.onChange(option.value);
    this.onTouched();
    if (this.closeOnSelect) this.close(true);
  }
  protected chooseItem(item: NtumDropdownItemComponent): void {
    if (this.itemDisabled(item)) return;
    if (this.multiple) {
      const selected = Array.isArray(this.formValue) ? [...this.formValue] : [];
      const index = selected.findIndex((value) => Object.is(value, item.value));
      if (index >= 0) selected.splice(index, 1);
      else selected.push(item.value);
      this.formValue = selected;
    } else {
      this.formValue = item.value;
      if (typeof item.value === 'string') {
        this.value = item.value;
        this.valueChange.emit(item.value);
      }
    }
    this.selectionChange.emit(this.formValue);
    this.onChange(this.formValue);
    this.onTouched();
    item.itemSelect.emit(item.value);
    if (this.closeOnSelect) this.close(true);
  }
  protected isSelected(value: unknown): boolean {
    return this.multiple
      ? Array.isArray(this.formValue) && this.formValue.some((entry) => Object.is(entry, value))
      : Object.is(this.formValue ?? this.value, value);
  }
  protected itemDisabled(item: NtumDropdownItemComponent): boolean {
    return (
      item.disabled ||
      !!(
        this.multiple &&
        this.maxItemSelected !== null &&
        this.maxItemSelected >= 0 &&
        this.selectedCount >= this.maxItemSelected &&
        !this.isSelected(item.value)
      )
    );
  }
  @HostListener('document:pointerdown', ['$event'])
  protected onDocumentPointerDown(event: PointerEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node | null))
      this.close(false);
  }
  private enabledOptions(): HTMLButtonElement[] {
    return Array.from(
      this.host.nativeElement.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)'),
    );
  }
  private focusOption(last: boolean): void {
    setTimeout(() => {
      if (!this.open) return;
      const options = this.enabledOptions();
      (last ? options.at(-1) : options[0])?.focus();
    });
  }
  private close(restoreFocus: boolean): void {
    this.open = false;
    this.unbindPositioning();
    this.onTouched();
    if (restoreFocus) this.trigger?.nativeElement.focus();
  }
  private bindPositioning(): void {
    document.addEventListener('scroll', this.reposition, true);
    window.addEventListener('resize', this.reposition);
  }
  private unbindPositioning(): void {
    document.removeEventListener('scroll', this.reposition, true);
    window.removeEventListener('resize', this.reposition);
  }
  private schedulePanelPosition(): void {
    setTimeout(() => {
      this.positionPanel();
      requestAnimationFrame(() => this.positionPanel());
    });
  }
  private positionPanel(): void {
    if (!this.open || !this.panel || !this.trigger) return;
    const rect = this.trigger.nativeElement.getBoundingClientRect();
    const panelHeight = this.panel.nativeElement.getBoundingClientRect().height;
    const width = Math.min(
      Math.max(rect.width, this.panel.nativeElement.scrollWidth),
      window.innerWidth - 16,
    );
    const below = window.innerHeight - rect.bottom - 8;
    const above = rect.top - 8;
    this.panelTop =
      panelHeight > below && above > below
        ? Math.max(8, rect.top - panelHeight - 4)
        : Math.min(rect.bottom + 4, Math.max(8, window.innerHeight - panelHeight - 8));
    this.panelLeft = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    this.panelWidth = width;
    this.cdr.markForCheck();
  }
  public ngOnDestroy(): void {
    this.unbindPositioning();
  }
}
