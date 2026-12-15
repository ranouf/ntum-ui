import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideChevronDown, type LucideIconInput } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';
import { NtumIconComponent } from '../icon/icon.component';

export interface NtumSidebarItem {
  id: string;
  label: string;
  href?: string;
  icon?: LucideIconInput;
  children?: readonly NtumSidebarItem[];
  hidden?: boolean;
}

/** Theme-aware navigation with optional grouped destinations and projected shell slots. */
@Component({
  selector: 'ntum-sidebar',
  standalone: true,
  imports: [NgTemplateOutlet, NtumButtonComponent, NtumIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="ntum-sidebar">
      <div class="ntum-sidebar__brand"><ng-content select="[ntumSidebarBrand]" /></div>
      <nav [attr.aria-label]="label">
        <ng-container
          [ngTemplateOutlet]="itemList"
          [ngTemplateOutletContext]="{ $implicit: items, depth: 0 }"
        />
      </nav>
      <div class="ntum-sidebar__footer"><ng-content select="[ntumSidebarFooter]" /></div>
    </aside>
    <ng-template #itemList let-entries let-depth="depth">
      <ul [attr.data-depth]="depth">
        @for (item of entries; track item.id) {
          @if (!item.hidden) {
            <li>
              @if (item.children?.length) {
                <ntum-button
                  [variant]="ghostVariant"
                  [fullWidth]="true"
                  [icon]="item.icon"
                  [ariaExpanded]="isExpanded(item)"
                  [ariaControls]="isExpanded(item) ? groupId(item) : null"
                  (click)="toggle(item)"
                >
                  <span class="ntum-sidebar__group-label">{{ item.label }}</span>
                  <ntum-icon [icon]="chevronIcon" [size]="16" />
                </ntum-button>
                @if (isExpanded(item)) {
                  <div [id]="groupId(item)">
                    <ng-container
                      [ngTemplateOutlet]="itemList"
                      [ngTemplateOutletContext]="{ $implicit: item.children, depth: depth + 1 }"
                    />
                  </div>
                }
              } @else if (item.href) {
                <a
                  [href]="item.href"
                  [attr.aria-current]="item.id === currentId ? 'page' : null"
                  (click)="onNavigate($event, item)"
                >
                  @if (item.icon) {
                    <ntum-icon [icon]="item.icon" [size]="18" />
                  }
                  <span>{{ item.label }}</span>
                </a>
              }
            </li>
          }
        }
      </ul>
    </ng-template>
  `,
  styles: `
    .ntum-sidebar {
      width: min(16rem, 100%);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      overflow: hidden;
    }
    .ntum-sidebar__brand:empty,
    .ntum-sidebar__footer:empty {
      display: none;
    }
    .ntum-sidebar__brand,
    .ntum-sidebar__footer {
      padding: var(--ntum-space-3);
    }
    .ntum-sidebar__brand {
      border-bottom: 1px solid var(--ntum-border);
    }
    .ntum-sidebar__footer {
      border-top: 1px solid var(--ntum-border);
    }
    .ntum-sidebar nav {
      padding: var(--ntum-space-3);
    }
    .ntum-sidebar ul {
      display: grid;
      gap: var(--ntum-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .ntum-sidebar ul[data-depth]:not([data-depth='0']) {
      padding-left: var(--ntum-space-3);
    }
    .ntum-sidebar a {
      display: flex;
      align-items: center;
      gap: var(--ntum-space-2);
      min-height: var(--ntum-control-height);
      padding: var(--ntum-space-2) var(--ntum-space-3);
      border-radius: var(--ntum-radius-small);
      color: inherit;
      text-decoration: none;
    }
    .ntum-sidebar a:hover,
    .ntum-sidebar a[aria-current='page'] {
      background: var(--ntum-background);
      color: var(--ntum-primary);
    }
    .ntum-sidebar a:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-sidebar__group-label {
      flex: 1;
      text-align: left;
    }
  `,
})
export class NtumSidebarComponent {
  private static nextInstanceId = 0;
  protected readonly ghostVariant = NtumButtonVariant.Ghost;
  protected readonly chevronIcon = LucideChevronDown;
  private readonly instanceId = ++NtumSidebarComponent.nextInstanceId;
  private readonly expandedIds = new Set<string>();
  private readonly collapsedIds = new Set<string>();

  @Input({ required: true }) public label!: string;
  @Input() public items: readonly NtumSidebarItem[] = [];
  @Input() public currentId = '';
  @Output() public readonly navigate = new EventEmitter<NtumSidebarItem>();

  protected groupId(item: NtumSidebarItem): string {
    return `ntum-sidebar-${this.instanceId}-group-${item.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  }

  protected isExpanded(item: NtumSidebarItem): boolean {
    if (this.collapsedIds.has(item.id)) return false;
    return this.expandedIds.has(item.id) || this.hasCurrentDescendant(item);
  }

  protected toggle(item: NtumSidebarItem): void {
    if (this.isExpanded(item)) {
      this.expandedIds.delete(item.id);
      this.collapsedIds.add(item.id);
    } else {
      this.collapsedIds.delete(item.id);
      this.expandedIds.add(item.id);
    }
  }

  protected onNavigate(event: MouseEvent, item: NtumSidebarItem): void {
    if (
      this.navigate.observed &&
      event.button === 0 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      this.navigate.emit(item);
    }
  }

  private hasCurrentDescendant(item: NtumSidebarItem): boolean {
    return !!item.children?.some(
      (child) => child.id === this.currentId || this.hasCurrentDescendant(child),
    );
  }
}
