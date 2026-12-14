import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  inject,
  Input,
  Output,
  ViewChild,
} from '@angular/core';

export interface NtumDropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

let nextDropdownId = 0;

/** Button-triggered single-choice listbox with keyboard navigation. */
@Component({
  selector: 'ntum-dropdown',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-dropdown">
      <button
        #trigger
        type="button"
        class="ntum-dropdown-trigger"
        aria-haspopup="listbox"
        [attr.aria-expanded]="open"
        [attr.aria-controls]="listId"
        [attr.aria-label]="label"
        (click)="toggleOpen()"
        (keydown.arrowdown)="openFromKey($event, false)"
        (keydown.arrowup)="openFromKey($event, true)"
      >
        {{ selectedLabel || placeholder }}
      </button>
      <div
        class="ntum-dropdown-list"
        [id]="listId"
        role="listbox"
        [attr.aria-label]="label"
        [hidden]="!open"
        (keydown)="handleKeydown($event)"
      >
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
      </div>
    </div>
  `,
  styles: `
    .ntum-dropdown {
      position: relative;
      display: inline-block;
      color: var(--ntum-foreground);
      font: inherit;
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
    .ntum-dropdown-list {
      position: absolute;
      z-index: var(--ntum-z-dropdown);
      top: calc(100% + var(--ntum-space-1));
      left: 0;
      min-width: 100%;
      padding: var(--ntum-space-1);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      box-shadow: var(--ntum-shadow-overlay);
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
export class NtumDropdownComponent {
  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-dropdown-${++nextDropdownId}`;
  @Input() public options: readonly NtumDropdownOption[] = [];
  @Input() public placeholder = 'Choose an option';
  @Input() public value = '';
  @Output() public readonly valueChange = new EventEmitter<string>();
  protected open = false;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected get listId(): string {
    return `${this.id}-list`;
  }
  protected get selectedLabel(): string | undefined {
    return this.options.find((option) => option.value === this.value)?.label;
  }
  protected toggleOpen(): void {
    this.open = !this.open;
    if (this.open) this.focusOption(false);
  }
  protected openFromKey(event: Event, last: boolean): void {
    event.preventDefault();
    this.open = true;
    this.focusOption(last);
  }
  protected handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close(true);
      return;
    }
    if (event.key === 'Tab') {
      this.open = false;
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
    this.valueChange.emit(option.value);
    this.close(true);
  }
  @HostListener('document:pointerdown', ['$event'])
  protected onDocumentPointerDown(event: PointerEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node | null))
      this.open = false;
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
    if (restoreFocus) this.trigger?.nativeElement.focus();
  }
}
