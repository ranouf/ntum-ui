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
import { LucideEllipsis, type LucideIconInput } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';

export interface NtumMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
}

let nextMenuId = 0;

/** Action menu button with arrow-key navigation and Escape dismissal. */
@Component({
  selector: 'ntum-menu',
  standalone: true,
  imports: [NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-menu">
      <ntum-button
        #trigger
        class="ntum-menu-trigger"
        [variant]="resolvedButtonVariant"
        [size]="variant === 'table-action' ? smallSize : mediumSize"
        [icon]="icon ?? (variant === 'table-action' ? ellipsisIcon : null)"
        [label]="label"
        [ariaHaspopup]="'menu'"
        [ariaExpanded]="open"
        [ariaControls]="menuId"
        (click)="toggleOpen()"
        (keydown.arrowdown)="openFromKey($event, false)"
        (keydown.arrowup)="openFromKey($event, true)"
      >
        @if (variant !== 'table-action') {
          {{ label }}
        }
      </ntum-button>
      <div
        class="ntum-menu-list"
        [id]="menuId"
        role="menu"
        [attr.aria-label]="label"
        [hidden]="!open"
        (keydown)="handleKeydown($event)"
      >
        @for (item of items; track item.id) {
          <ntum-button
            [variant]="menuButtonVariant"
            [nativeRole]="'menuitem'"
            [tabIndex]="-1"
            [disabled]="!!item.disabled"
            (click)="choose(item)"
          >
            {{ item.label }}
          </ntum-button>
        }
      </div>
    </div>
  `,
  styles: `
    .ntum-menu {
      position: relative;
      display: inline-block;
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-menu-list {
      position: absolute;
      z-index: var(--ntum-z-dropdown);
      top: calc(100% + var(--ntum-space-1));
      left: 0;
      min-width: max(100%, 10rem);
      padding: var(--ntum-space-1);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-menu-list[hidden] {
      display: none;
    }
    .ntum-menu-list ntum-button {
      display: block;
      width: 100%;
    }
  `,
})
export class NtumMenuComponent {
  protected readonly ellipsisIcon = LucideEllipsis;
  protected readonly smallSize = NtumButtonSize.Small;
  protected readonly mediumSize = NtumButtonSize.Medium;
  protected readonly menuButtonVariant = NtumButtonVariant.Menu;
  @ViewChild('trigger', { read: ElementRef }) private trigger?: ElementRef<HTMLElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-menu-${++nextMenuId}`;
  @Input() public variant: 'default' | 'table-action' = 'default';
  @Input() public buttonVariant: NtumButtonVariant | null = null;
  @Input() public icon: LucideIconInput | null = null;
  @Input() public items: readonly NtumMenuItem[] = [];
  @Output() public readonly selected = new EventEmitter<string>();
  protected open = false;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected get menuId(): string {
    return `${this.id}-list`;
  }
  protected get resolvedButtonVariant(): NtumButtonVariant {
    return (
      this.buttonVariant ??
      (this.variant === 'table-action' ? NtumButtonVariant.Ghost : NtumButtonVariant.Outline)
    );
  }
  protected toggleOpen(): void {
    this.open = !this.open;
    if (this.open) this.focusItem(false);
  }
  protected openFromKey(event: Event, last: boolean): void {
    event.preventDefault();
    this.open = true;
    this.focusItem(last);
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
    const options = this.enabledItems();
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
  protected choose(item: NtumMenuItem): void {
    if (item.disabled) return;
    this.selected.emit(item.id);
    this.close(true);
  }
  @HostListener('document:pointerdown', ['$event'])
  protected onDocumentPointerDown(event: PointerEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node | null))
      this.open = false;
  }
  private enabledItems(): HTMLButtonElement[] {
    return Array.from(
      this.host.nativeElement.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not(:disabled)',
      ),
    );
  }
  private focusItem(last: boolean): void {
    setTimeout(() => {
      if (!this.open) return;
      const items = this.enabledItems();
      (last ? items.at(-1) : items[0])?.focus();
    });
  }
  private close(restoreFocus: boolean): void {
    this.open = false;
    if (restoreFocus) this.trigger?.nativeElement.querySelector('button')?.focus();
  }
}
