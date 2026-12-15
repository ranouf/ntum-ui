import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { LucideArrowLeft, LucideChevronRight, type LucideIconInput } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';
import { NtumIconComponent } from '../icon/icon.component';

export type NtumLinkVariant =
  'default' | 'muted' | 'navigation-back' | 'sidebar-footer' | 'section-header' | 'list-item';

/** A native navigation link with theme-aware focus treatment. */
@Component({
  selector: 'ntum-link',
  standalone: true,
  imports: [NgTemplateOutlet, NtumButtonComponent, NtumIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content>
      @if (resolvedIcon; as leading) {
        <ntum-icon [icon]="leading" />
      }
      <span class="ntum-link-label"><ng-content /></span>
      @if (resolvedTrailingIcon; as trailing) {
        <ntum-icon [icon]="trailing" />
      }
    </ng-template>
    @if (resolvedHref; as destination) {
      <a
        class="ntum-link"
        [attr.data-variant]="variant"
        [class.ntum-link--selected]="selected"
        [href]="destination"
        [attr.target]="target"
        [attr.rel]="target === '_blank' ? 'noopener noreferrer' : null"
        [attr.aria-current]="selected ? 'page' : current"
        [attr.aria-label]="ariaLabel || null"
        (click)="onNavigate($event, destination)"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    } @else {
      <ntum-button [variant]="ghostVariant" [label]="ariaLabel" (click)="activated.emit()">
        <ng-container [ngTemplateOutlet]="content" />
      </ntum-button>
    }
  `,
  styles: `
    .ntum-link {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-1);
      color: var(--ntum-primary);
      font: inherit;
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
    .ntum-link:hover {
      text-decoration-thickness: 2px;
    }
    .ntum-link:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
      border-radius: var(--ntum-radius-small);
    }
    .ntum-link--muted {
      color: var(--ntum-muted);
    }
    .ntum-link-label {
      min-width: 0;
    }
    .ntum-link[data-variant='navigation-back'] {
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
      font-weight: 500;
      text-decoration: none;
    }
    .ntum-link[data-variant='navigation-back']:hover {
      text-decoration: underline;
    }
    .ntum-link[data-variant='sidebar-footer'] {
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-link[data-variant='section-header'] {
      font-size: var(--ntum-font-size-small);
      font-weight: 700;
      text-decoration: none;
    }
    .ntum-link[data-variant='section-header']:hover {
      text-decoration: underline;
    }
    .ntum-link[data-variant='list-item'] {
      box-sizing: border-box;
      display: flex;
      width: 100%;
      padding: var(--ntum-space-4);
      border-bottom: 1px solid var(--ntum-border);
      border-left: 3px solid transparent;
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      text-decoration: none;
    }
    .ntum-link[data-variant='list-item']:hover {
      background: var(--ntum-surface);
    }
    .ntum-link[data-variant='list-item'].ntum-link--selected {
      border-left-color: var(--ntum-primary);
      background: var(--ntum-secondary);
    }
  `,
})
export class NtumLinkComponent {
  protected readonly ghostVariant = NtumButtonVariant.Ghost;
  protected readonly backIcon = LucideArrowLeft;
  protected readonly nextIcon = LucideChevronRight;
  @Input() public href: string | null = null;
  /** Router-free route path. Subscribe to navigate for SPA navigation. */
  @Input() public routerLink: string | readonly string[] | null = null;
  @Input() public variant: NtumLinkVariant = 'default';
  @Input() public current: 'page' | 'step' | null = null;
  @Input({ transform: booleanAttribute }) public selected = false;
  @Input() public target: string | null = null;
  @Input() public ariaLabel = '';
  @Input() public icon: LucideIconInput | null = null;
  @Input() public trailingIcon: LucideIconInput | null = null;
  @Output() public readonly navigate = new EventEmitter<string>();
  @Output() public readonly activated = new EventEmitter<void>();

  protected get resolvedHref(): string | null {
    if (this.routerLink) {
      const path = Array.isArray(this.routerLink)
        ? this.routerLink.filter(Boolean).join('/')
        : this.routerLink;
      return String(path).replace(/\/{2,}/g, '/');
    }
    return this.href;
  }

  protected get resolvedIcon(): LucideIconInput | null {
    return this.icon ?? (this.variant === 'navigation-back' ? this.backIcon : null);
  }

  protected get resolvedTrailingIcon(): LucideIconInput | null {
    return this.trailingIcon ?? (this.variant === 'section-header' ? this.nextIcon : null);
  }

  protected onNavigate(event: MouseEvent, destination: string): void {
    if (
      !this.navigate.observed ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      this.target === '_blank'
    )
      return;
    event.preventDefault();
    this.navigate.emit(destination);
  }
}
