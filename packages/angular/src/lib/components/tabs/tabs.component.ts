import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
  QueryList,
  TemplateRef,
  ViewChild,
} from '@angular/core';

export interface NtumTab {
  id: string;
  label: string;
  content?: string;
  template?: TemplateRef<unknown>;
  disabled?: boolean;
  count?: number | null;
}

/** Declarative tab panel for projected content. */
@Component({
  selector: 'ntum-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumTabComponent {
  @Input({ required: true }) public label!: string;
  @Input() public id = '';
  @Input() public count: number | null = null;
  @Input() public disabled = false;
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;
}

let nextTabsId = 0;

/** Accessible tabs with arrow-key navigation and optional Angular templates. */
@Component({
  selector: 'ntum-tabs',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-tabs">
      <div
        class="ntum-tabs-list"
        role="tablist"
        [attr.aria-label]="label"
        (keydown)="handleKeydown($event)"
      >
        @for (tab of displayedTabs; track tab.id; let index = $index) {
          <button
            type="button"
            role="tab"
            [id]="tabId(index)"
            [attr.aria-controls]="panelId(index)"
            [attr.aria-selected]="index === activeIndex"
            [attr.tabindex]="index === activeIndex ? 0 : -1"
            [disabled]="tab.disabled"
            [attr.data-ntum-tab-index]="index"
            (click)="activate(index)"
          >
            {{ tab.label }}
            @if (tab.count !== null && tab.count !== undefined) {
              <span class="ntum-tabs-count">{{ tab.count }}</span>
            }
          </button>
        }
      </div>
      @for (tab of displayedTabs; track tab.id; let index = $index) {
        <div
          class="ntum-tabs-panel"
          role="tabpanel"
          [id]="panelId(index)"
          [attr.aria-labelledby]="tabId(index)"
          [hidden]="index !== activeIndex"
          tabindex="0"
        >
          @if (index === activeIndex) {
            @if (tab.template; as template) {
              <ng-container [ngTemplateOutlet]="template" />
            } @else {
              {{ tab.content }}
            }
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ntum-tabs {
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-tabs-list {
      display: flex;
      gap: var(--ntum-space-2);
      overflow-x: auto;
      border-bottom: 1px solid var(--ntum-border);
    }
    .ntum-tabs-list button {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--ntum-foreground);
      font: inherit;
      white-space: nowrap;
      cursor: pointer;
    }
    .ntum-tabs-list button[aria-selected='true'] {
      border-color: var(--ntum-primary);
      color: var(--ntum-primary);
      font-weight: 600;
    }
    .ntum-tabs-count {
      display: inline-flex;
      min-width: 1.5rem;
      justify-content: center;
      margin-left: var(--ntum-space-2);
      padding: 0 var(--ntum-space-2);
      border-radius: var(--ntum-radius);
      background: var(--ntum-secondary);
      color: var(--ntum-secondary-foreground);
      font-size: 0.8em;
    }
    .ntum-tabs-list button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-tabs-list button:focus-visible,
    .ntum-tabs-panel:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-tabs-panel {
      padding: var(--ntum-space-4) 0;
    }
    .ntum-tabs-panel[hidden] {
      display: none;
    }
  `,
})
export class NtumTabsComponent {
  @ContentChildren(NtumTabComponent) private projectedTabs?: QueryList<NtumTabComponent>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-tabs-${++nextTabsId}`;
  @Input() public tabs: readonly NtumTab[] = [];
  @Input() public activeId = '';
  @Input() public selectedIndex: number | null = null;
  @Output() public readonly activeIdChange = new EventEmitter<string>();
  @Output() public readonly selectedIndexChange = new EventEmitter<number>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected get displayedTabs(): readonly NtumTab[] {
    const projected = this.projectedTabs?.toArray() ?? [];
    if (!projected.length) return this.tabs;
    return projected.map((tab, index) => ({
      id: tab.id || `projected-${index}`,
      label: tab.label,
      count: tab.count,
      disabled: tab.disabled,
      template: tab.template,
    }));
  }

  protected get activeIndex(): number {
    const tabs = this.displayedTabs;
    if (
      this.selectedIndex !== null &&
      tabs[this.selectedIndex] &&
      !tabs[this.selectedIndex].disabled
    ) {
      return this.selectedIndex;
    }
    const requested = tabs.findIndex((tab) => tab.id === this.activeId && !tab.disabled);
    return requested >= 0 ? requested : tabs.findIndex((tab) => !tab.disabled);
  }
  protected tabId(index: number): string {
    return `${this.id}-tab-${index}`;
  }
  protected panelId(index: number): string {
    return `${this.id}-panel-${index}`;
  }
  protected activate(index: number): void {
    const tab = this.displayedTabs[index];
    if (!tab || tab.disabled || index === this.activeIndex) return;
    if (this.selectedIndex !== null || this.projectedTabs?.length) {
      this.selectedIndex = index;
    }
    this.activeId = tab.id;
    this.activeIdChange.emit(tab.id);
    this.selectedIndexChange.emit(index);
  }
  protected handleKeydown(event: KeyboardEvent): void {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    const enabled = this.displayedTabs
      .map((tab, index) => (tab.disabled ? -1 : index))
      .filter((index) => index >= 0);
    if (!enabled.length) return;
    event.preventDefault();
    const current = this.activeIndex;
    const position = Math.max(0, enabled.indexOf(current));
    const next =
      event.key === 'Home'
        ? enabled[0]
        : event.key === 'End'
          ? enabled[enabled.length - 1]
          : enabled[
              (position + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length
            ];
    this.activate(next);
    this.host.nativeElement.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }
}
