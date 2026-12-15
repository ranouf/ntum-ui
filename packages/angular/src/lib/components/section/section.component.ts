import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ContentChild, Input } from '@angular/core';
import { type LucideIconInput } from '@lucide/angular';
import { NtumIconComponent } from '../icon/icon.component';
import { NtumSectionHeaderActionDirective } from './section-header-action.directive';

export type NtumSectionVariant = 'default' | 'plain';

let nextSectionId = 0;

/** A named content section with a real heading and projected body. */
@Component({
  selector: 'ntum-section',
  standalone: true,
  imports: [NgTemplateOutlet, NtumIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="ntum-section"
      [attr.data-variant]="variant"
      [attr.aria-labelledby]="showHeader && title ? headingId : null"
    >
      @if (showHeader && (title || icon || headerAction)) {
        <header class="ntum-section-header">
          <div class="ntum-section-heading">
            @if (icon) {
              <ntum-icon [icon]="icon" [size]="16" />
            }
            @if (title) {
              @if (level === 2) {
                <h2 [id]="headingId">{{ title }}</h2>
              } @else {
                <h3 [id]="headingId">{{ title }}</h3>
              }
            }
          </div>
          @if (headerAction; as action) {
            <div class="ntum-section-action">
              <ng-container [ngTemplateOutlet]="action.template" />
            </div>
          }
        </header>
      }
      <div class="ntum-section-content"><ng-content /></div>
    </section>
  `,
  styles: `
    .ntum-section {
      display: block;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      overflow: hidden;
    }
    .ntum-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ntum-space-3);
      padding: var(--ntum-space-4) var(--ntum-space-5);
      border-bottom: 1px solid var(--ntum-border);
    }
    .ntum-section-heading {
      display: inline-flex;
      align-items: center;
      min-width: 0;
      gap: var(--ntum-space-2);
    }
    .ntum-section-heading ntum-icon {
      color: var(--ntum-muted);
    }
    .ntum-section-action {
      flex: none;
    }
    .ntum-section h2,
    .ntum-section h3 {
      margin: 0;
      color: var(--ntum-primary);
      font-size: var(--ntum-font-size-small);
      font-weight: 700;
      letter-spacing: 0.04em;
      line-height: 1.25;
      text-transform: uppercase;
    }
    .ntum-section-content {
      min-width: 0;
      padding: var(--ntum-space-5);
      line-height: 1.5;
    }
    .ntum-section[data-variant='plain'] {
      border: 0;
      border-radius: 0;
      background: transparent;
    }
    .ntum-section[data-variant='plain'] .ntum-section-header {
      padding-inline: 0;
      border-bottom: 0;
    }
    .ntum-section[data-variant='plain'] .ntum-section-content {
      padding-inline: 0;
    }
  `,
})
export class NtumSectionComponent {
  @Input() public title = '';
  @Input() public id = `ntum-section-${++nextSectionId}`;
  @Input() public level: 2 | 3 = 2;
  @Input() public showHeader = true;
  @Input() public icon: LucideIconInput | null = null;
  @Input() public variant: NtumSectionVariant = 'default';
  @ContentChild(NtumSectionHeaderActionDirective)
  protected headerAction?: NtumSectionHeaderActionDirective;
  protected get headingId(): string {
    return `${this.id}-heading`;
  }
}
