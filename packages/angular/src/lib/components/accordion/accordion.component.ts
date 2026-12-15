import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  TemplateRef,
} from '@angular/core';

export interface NtumAccordionItem {
  id: string;
  title: string;
  content?: string;
  template?: TemplateRef<unknown>;
  disabled?: boolean;
}

export type NtumAccordionVariant = 'default' | 'plain';

/** Native details-based accordion with projected content or a legacy items list. */
@Component({
  selector: 'ntum-accordion',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-accordion" [attr.aria-label]="label">
      @if (!items) {
        <details [class.ntum-accordion-plain]="variant === 'plain'" [open]="open">
          <summary (click)="toggleProjected($event)">
            <ng-content select="[accordionTitle]" />
          </summary>
          <div class="ntum-accordion-panel"><ng-content /></div>
        </details>
      }
      @for (item of items ?? []; track item.id) {
        <details [open]="expandedIds.includes(item.id)">
          <summary
            [attr.aria-disabled]="item.disabled ? 'true' : null"
            (click)="toggle($event, item)"
          >
            {{ item.title }}
          </summary>
          <div class="ntum-accordion-panel">
            @if (item.template; as template) {
              <ng-container [ngTemplateOutlet]="template" />
            } @else {
              {{ item.content }}
            }
          </div>
        </details>
      }
    </div>
  `,
  styles: `
    .ntum-accordion {
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-accordion:has(.ntum-accordion-plain) {
      border: 0;
    }
    .ntum-accordion .ntum-accordion-plain summary {
      padding: var(--ntum-space-2) 0;
      background: transparent;
    }
    .ntum-accordion .ntum-accordion-plain .ntum-accordion-panel {
      padding: var(--ntum-space-2) 0;
    }
    .ntum-accordion details + details {
      border-top: 1px solid var(--ntum-border);
    }
    .ntum-accordion summary {
      padding: var(--ntum-space-3) var(--ntum-space-4);
      background: var(--ntum-surface);
      cursor: pointer;
      font-weight: 600;
    }
    .ntum-accordion summary[aria-disabled='true'] {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .ntum-accordion summary:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: -2px;
    }
    .ntum-accordion-panel {
      padding: var(--ntum-space-4);
    }
  `,
})
export class NtumAccordionComponent {
  @Input() public label = 'Accordion';
  @Input() public items: readonly NtumAccordionItem[] | null = null;
  @Input() public multiple = false;
  @Input() public expandedIds: readonly string[] = [];
  @Input() public open = false;
  @Input() public variant: NtumAccordionVariant = 'default';
  @Output() public readonly expandedIdsChange = new EventEmitter<readonly string[]>();
  @Output() public readonly openChange = new EventEmitter<boolean>();

  protected toggleProjected(event: MouseEvent): void {
    event.preventDefault();
    this.open = !this.open;
    this.openChange.emit(this.open);
  }

  protected toggle(event: MouseEvent, item: NtumAccordionItem): void {
    event.preventDefault();
    if (item.disabled) return;
    this.expandedIds = this.expandedIds.includes(item.id)
      ? this.expandedIds.filter((id) => id !== item.id)
      : this.multiple
        ? [...this.expandedIds, item.id]
        : [item.id];
    this.expandedIdsChange.emit(this.expandedIds);
  }
}
