import { NgTemplateOutlet } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  HostListener,
  inject,
  Input,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import { LucideChevronRight, LucideEllipsis, type LucideIconInput } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';
import { NtumIconComponent } from '../icon/icon.component';
import {
  NtumMenuContentComponent,
  NtumMenuItemComponent,
  NtumMenuTriggerComponent,
  type NtumMenuNode,
} from './menu-parts.component';

export interface NtumMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export type NtumMenuXPosition = 'before' | 'after';
export type NtumMenuYPosition = 'above' | 'below' | null;

let nextMenuId = 0;

/** Action menu button with arrow-key navigation and Escape dismissal. */
@Component({
  selector: 'ntum-menu',
  standalone: true,
  imports: [NgTemplateOutlet, NtumButtonComponent, NtumIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-menu" [attr.data-variant]="variant">
      @if (projectedTrigger?.template; as template) {
        <div
          #projectedTriggerHost
          class="ntum-menu-projected-trigger"
          (click)="toggleOpen()"
          (keydown.arrowdown)="openFromKey($event, false)"
          (keydown.arrowup)="openFromKey($event, true)"
          (keydown.enter)="onProjectedTriggerKey($event)"
          (keydown.space)="onProjectedTriggerKey($event)"
        >
          <ng-container [ngTemplateOutlet]="template" />
        </div>
      } @else {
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
      }
      <div
        #panel
        class="ntum-menu-list"
        [id]="menuId"
        role="menu"
        [attr.aria-label]="label"
        [hidden]="!open"
        [style.visibility]="open && !panelReady ? 'hidden' : null"
        [style.left.px]="panelLeft"
        [style.top.px]="panelTop"
        [style.width.px]="panelWidth"
        [style.min-width.px]="minPanelWidth"
        (keydown)="handleKeydown($event)"
      >
        @if (projectedContent) {
          <ng-container
            [ngTemplateOutlet]="renderNodes"
            [ngTemplateOutletContext]="{ $implicit: projectedContent.nodes, level: 0 }"
          />
        } @else {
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
        }
      </div>
    </div>

    <ng-template #renderNodes let-nodes let-level="level">
      @for (node of nodes; track $index; let index = $index) {
        @if (node.separator) {
          <div class="ntum-menu-separator" role="separator"></div>
        } @else if (node.item; as item) {
          @if (!item.interactive) {
            <div class="ntum-menu-static">
              <ng-container [ngTemplateOutlet]="item.template ?? null" />
            </div>
          } @else {
            <div #row class="ntum-menu-row" (mouseenter)="onItemHover(level, index, node, row)">
              <ntum-button
                [variant]="menuButtonVariant"
                [nativeRole]="'menuitem'"
                [tabIndex]="-1"
                [label]="item.label ?? ''"
                [disabled]="item.disabled"
                [ariaHaspopup]="node.children.length ? 'menu' : null"
                [ariaExpanded]="node.children.length ? isSubmenuOpen(level, index) : null"
                (click)="activateProjected(item, node, level, index, row)"
                (keydown.arrowright)="openSubmenuFromKey($event, node, level, index, row)"
              >
                <ng-container [ngTemplateOutlet]="item.template ?? null" />
                @if (node.children.length) {
                  <ntum-icon [icon]="chevronIcon" />
                }
              </ntum-button>
              @if (node.children.length && isSubmenuOpen(level, index)) {
                <div
                  class="ntum-menu-submenu"
                  role="menu"
                  [attr.aria-label]="item.label"
                  [style.left.px]="submenuLeft[level]"
                  [style.top.px]="submenuTop[level]"
                >
                  <ng-container
                    [ngTemplateOutlet]="renderNodes"
                    [ngTemplateOutletContext]="{ $implicit: node.children, level: level + 1 }"
                  />
                </div>
              }
            </div>
          }
        }
      }
    </ng-template>
  `,
  styles: `
    .ntum-menu {
      display: inline-block;
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-menu-projected-trigger {
      display: inline-flex;
    }
    .ntum-menu-list,
    .ntum-menu-submenu {
      position: fixed;
      z-index: var(--ntum-z-dropdown);
      min-width: 11.25rem;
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
    .ntum-menu-submenu {
      z-index: calc(var(--ntum-z-dropdown) + 1);
    }
    .ntum-menu-row {
      position: relative;
    }
    .ntum-menu-row ntum-icon {
      margin-left: auto;
    }
    .ntum-menu-separator {
      height: 1px;
      margin: var(--ntum-space-1);
      background: var(--ntum-border);
    }
    .ntum-menu-static {
      padding: var(--ntum-space-2) var(--ntum-space-3);
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumMenuComponent implements AfterViewInit, OnDestroy {
  protected readonly ellipsisIcon = LucideEllipsis;
  protected readonly chevronIcon = LucideChevronRight;
  protected readonly smallSize = NtumButtonSize.Small;
  protected readonly mediumSize = NtumButtonSize.Medium;
  protected readonly menuButtonVariant = NtumButtonVariant.Menu;
  @ViewChild('trigger', { read: ElementRef }) private trigger?: ElementRef<HTMLElement>;
  @ViewChild('projectedTriggerHost', { read: ElementRef })
  private projectedTriggerHost?: ElementRef<HTMLElement>;
  @ViewChild('panel', { read: ElementRef }) private panel?: ElementRef<HTMLElement>;
  @ContentChild(NtumMenuTriggerComponent) protected projectedTrigger?: NtumMenuTriggerComponent;
  @ContentChild(NtumMenuContentComponent) protected projectedContent?: NtumMenuContentComponent;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-menu-${++nextMenuId}`;
  @Input() public variant: 'default' | 'table-action' = 'default';
  @Input() public buttonVariant: NtumButtonVariant | null = null;
  @Input() public icon: LucideIconInput | null = null;
  @Input() public items: readonly NtumMenuItem[] = [];
  @Input() public xPosition: NtumMenuXPosition = 'after';
  @Input() public yPosition: NtumMenuYPosition = null;
  @Input() public submenuXPosition: NtumMenuXPosition = 'after';
  @Input() public panelWidth: number | null = null;
  @Input() public minPanelWidth: number | null = null;
  @Output() public readonly selected = new EventEmitter<string>();
  protected open = false;
  protected panelReady = false;
  protected panelLeft = 0;
  protected panelTop = 0;
  protected openPath: number[] = [];
  protected submenuLeft: number[] = [];
  protected submenuTop: number[] = [];
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly cdr = inject(ChangeDetectorRef);

  public ngAfterViewInit(): void {
    this.syncProjectedTriggerAria();
  }

  public ngOnDestroy(): void {
    this.open = false;
    document.removeEventListener('scroll', this.onDocumentScroll, true);
  }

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
    if (this.open) {
      this.close(false);
      return;
    }
    this.openMenu(false);
  }
  protected openFromKey(event: Event, last: boolean): void {
    event.preventDefault();
    this.openMenu(last);
  }
  protected onProjectedTriggerKey(event: Event): void {
    if (event.target !== this.projectedTriggerHost?.nativeElement) return;
    event.preventDefault();
    this.toggleOpen();
  }
  private openMenu(last: boolean): void {
    this.open = true;
    this.panelReady = false;
    this.openPath = [];
    this.syncProjectedTriggerAria();
    setTimeout(() => {
      if (!this.open) return;
      this.updatePanelLayout();
      this.focusItem(last);
      setTimeout(() => {
        if (this.open) document.addEventListener('scroll', this.onDocumentScroll, true);
      }, 100);
    });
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
    const currentMenu = (event.target as HTMLElement).closest<HTMLElement>('[role="menu"]');
    if (!currentMenu) return;
    if (event.key === 'ArrowLeft' && currentMenu !== this.panel?.nativeElement) {
      event.preventDefault();
      const row = currentMenu.parentElement;
      const trigger = row?.querySelector<HTMLButtonElement>(':scope > ntum-button > button');
      this.openPath.pop();
      this.cdr.detectChanges();
      trigger?.focus();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const options = this.enabledItems(currentMenu);
    if (!options.length) return;
    const current = options.indexOf(event.target as HTMLButtonElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? options.length - 1
          : (current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[next]?.focus({ preventScroll: true });
  }
  protected choose(item: NtumMenuItem): void {
    if (item.disabled) return;
    this.selected.emit(item.id);
    this.close(true);
  }
  protected activateProjected(
    item: NtumMenuItemComponent,
    node: NtumMenuNode,
    level: number,
    index: number,
    row: HTMLElement,
  ): void {
    if (item.disabled) return;
    if (node.children.length) {
      this.openSubmenu(level, index, row);
      this.focusSubmenu(row);
      return;
    }
    item.activate();
    if (item.id) this.selected.emit(item.id);
    this.close(true);
  }
  protected onItemHover(level: number, index: number, node: NtumMenuNode, row: HTMLElement): void {
    this.openPath = this.openPath.slice(0, level);
    if (node.children.length) this.openSubmenu(level, index, row);
  }
  protected openSubmenuFromKey(
    event: Event,
    node: NtumMenuNode,
    level: number,
    index: number,
    row: HTMLElement,
  ): void {
    if (!node.children.length) return;
    event.preventDefault();
    this.openSubmenu(level, index, row);
    this.focusSubmenu(row);
  }
  protected isSubmenuOpen(level: number, index: number): boolean {
    return this.openPath[level] === index;
  }
  @HostListener('document:pointerdown', ['$event'])
  protected onDocumentPointerDown(event: PointerEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node | null))
      this.close(false);
  }
  @HostListener('window:resize')
  protected onWindowResize(): void {
    if (this.open) this.updatePanelLayout();
  }
  private readonly onDocumentScroll = (): void => this.close(false);
  private enabledItems(menu: HTMLElement): HTMLButtonElement[] {
    return Array.from(menu.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]')).filter(
      (button) => !button.disabled && button.closest('[role="menu"]') === menu,
    );
  }
  private focusItem(last: boolean): void {
    const panel = this.panel?.nativeElement;
    if (!panel || !this.open) return;
    const items = this.enabledItems(panel);
    (last ? items.at(-1) : items[0])?.focus({ preventScroll: true });
  }
  private focusSubmenu(row: HTMLElement): void {
    setTimeout(() => {
      const submenu = row.querySelector<HTMLElement>(':scope > [role="menu"]');
      if (submenu) this.enabledItems(submenu)[0]?.focus({ preventScroll: true });
    });
  }
  private openSubmenu(level: number, index: number, row: HTMLElement): void {
    this.openPath = [...this.openPath.slice(0, level), index];
    const rect = row.getBoundingClientRect();
    const width = Math.max(this.panelWidth ?? 0, this.minPanelWidth ?? 0, 180);
    const offset = 6;
    const after = rect.right + offset;
    const before = rect.left - width - offset;
    const placeBefore =
      this.submenuXPosition === 'before' ||
      (this.submenuXPosition === 'after' && after + width > window.innerWidth - 8 && before >= 8);
    this.submenuLeft[level] = Math.max(
      8,
      Math.min(placeBefore ? before : after, window.innerWidth - width - 8),
    );
    this.submenuTop[level] = Math.max(8, Math.min(rect.top, window.innerHeight - 180 - 8));
  }
  private updatePanelLayout(): void {
    const panel = this.panel?.nativeElement;
    const trigger = this.triggerElement();
    if (!panel || !trigger) return;
    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const width = panelRect.width;
    const height = panelRect.height;
    const below = window.innerHeight - triggerRect.bottom - 8;
    const above = triggerRect.top - 8;
    const dropUp =
      this.yPosition === 'above' ||
      (this.yPosition !== 'below' && height + 6 > below && above > below);
    this.panelLeft = Math.max(
      8,
      Math.min(
        this.xPosition === 'before' ? triggerRect.right - width : triggerRect.left,
        window.innerWidth - width - 8,
      ),
    );
    this.panelTop = Math.max(
      8,
      Math.min(
        dropUp ? triggerRect.top - height - 6 : triggerRect.bottom + 6,
        window.innerHeight - height - 8,
      ),
    );
    this.panelReady = true;
    this.cdr.detectChanges();
  }
  private triggerElement(): HTMLElement | null {
    return (
      this.projectedTriggerHost?.nativeElement.querySelector('button') ??
      this.projectedTriggerHost?.nativeElement ??
      this.trigger?.nativeElement.querySelector('button') ??
      null
    );
  }
  private syncProjectedTriggerAria(): void {
    const wrapper = this.projectedTriggerHost?.nativeElement;
    if (!wrapper) return;
    const button = wrapper.querySelector('button');
    const target = button ?? wrapper;
    if (button) {
      wrapper.removeAttribute('role');
      wrapper.removeAttribute('tabindex');
    } else {
      wrapper.setAttribute('role', 'button');
      wrapper.setAttribute('tabindex', '0');
    }
    target.setAttribute('aria-haspopup', 'menu');
    target.setAttribute('aria-expanded', String(this.open));
    target.setAttribute('aria-controls', this.menuId);
    if (!target.getAttribute('aria-label') && !target.textContent?.trim())
      target.setAttribute('aria-label', this.label);
  }
  private close(restoreFocus: boolean): void {
    this.open = false;
    this.panelReady = false;
    this.openPath = [];
    document.removeEventListener('scroll', this.onDocumentScroll, true);
    this.syncProjectedTriggerAria();
    this.cdr.markForCheck();
    if (restoreFocus) this.triggerElement()?.focus();
  }
}
