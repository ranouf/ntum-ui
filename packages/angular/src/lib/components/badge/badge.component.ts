import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideDynamicIcon, LucideIconInput, LucideX } from '@lucide/angular';

export type NtumBadgeVariant =
  'neutral' | 'muted' | 'success' | 'warning' | 'danger' | 'info' | 'tag';

/** A status badge or removable tag with projected or labelled content. */
@Component({
  selector: 'ntum-badge',
  standalone: true,
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ntum-badge"
      [class.ntum-badge--success]="variant === 'success'"
      [class.ntum-badge--warning]="variant === 'warning'"
      [class.ntum-badge--danger]="variant === 'danger'"
      [class.ntum-badge--info]="variant === 'info'"
      [class.ntum-badge--muted]="variant === 'muted'"
      [class.ntum-badge--tag]="variant === 'tag'"
      [class.ntum-badge--removable]="showRemove"
      [attr.data-variant]="variant"
    >
      @if (icon) {
        <svg class="ntum-badge__icon" [lucideIcon]="icon" aria-hidden="true"></svg>
      }
      <span class="ntum-badge__content"
        ><ng-content>{{ label }}</ng-content></span
      >
      @if (showRemove) {
        <button
          type="button"
          class="ntum-badge__remove"
          [attr.aria-label]="removeLabel || 'Remove ' + (label || 'badge')"
          [disabled]="disabled"
          (click)="remove.emit()"
        >
          <svg [lucideIcon]="xIcon" aria-hidden="true"></svg>
        </button>
      }
    </span>
  `,
  styles: `
    .ntum-badge {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-1);
      min-height: 1.375rem;
      padding: var(--ntum-space-1) var(--ntum-space-2);
      border: 1px solid transparent;
      border-radius: var(--ntum-radius-small);
      background: var(--ntum-secondary);
      color: var(--ntum-secondary-foreground);
      font: inherit;
      font-size: var(--ntum-font-size-small);
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
    }
    .ntum-badge--success {
      background: var(--ntum-success);
      color: var(--ntum-success-foreground);
    }
    .ntum-badge--warning {
      background: var(--ntum-warning);
      color: var(--ntum-warning-foreground);
    }
    .ntum-badge--danger {
      background: var(--ntum-danger);
      color: var(--ntum-danger-foreground);
    }
    .ntum-badge--info {
      border-color: var(--ntum-primary);
      background: color-mix(in srgb, var(--ntum-primary) 12%, var(--ntum-surface));
      color: var(--ntum-primary);
    }
    .ntum-badge--muted {
      border-color: var(--ntum-border);
      background: var(--ntum-surface);
      color: var(--ntum-muted);
    }
    .ntum-badge--tag {
      border-color: var(--ntum-border);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font-weight: 500;
    }
    .ntum-badge--removable {
      border-radius: 999px;
    }
    .ntum-badge__icon,
    .ntum-badge__remove svg {
      width: 0.875rem;
      height: 0.875rem;
      fill: none;
      flex: none;
    }
    .ntum-badge__remove {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.25rem;
      height: 1.25rem;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: inherit;
      cursor: pointer;
    }
    .ntum-badge__remove:hover:not(:disabled) {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }
    .ntum-badge__remove:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-badge__remove:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  `,
})
export class NtumBadgeComponent {
  @Input() public label = '';
  @Input() public variant: NtumBadgeVariant = 'neutral';
  @Input() public icon: LucideIconInput | null = null;
  @Input() public removable: boolean | null = null;
  @Input() public removeLabel = '';
  @Input() public disabled = false;
  @Output() public readonly remove = new EventEmitter<void>();

  protected readonly xIcon = LucideX;

  protected get showRemove(): boolean {
    return this.removable ?? this.remove.observed;
  }
}
