import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideDynamicIcon, LucideX } from '@lucide/angular';

/** A short label with an optional native removal action. */
@Component({
  selector: 'ntum-chip',
  standalone: true,
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ntum-chip">
      <span>{{ label }}</span>
      @if (removable) {
        <button
          type="button"
          class="ntum-chip__remove"
          [attr.aria-label]="'Remove ' + label"
          [disabled]="disabled"
          (click)="removed.emit()"
        >
          <svg [lucideIcon]="xIcon" aria-hidden="true"></svg>
        </button>
      }
    </span>
  `,
  styles: `
    .ntum-chip {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-2);
      padding: var(--ntum-space-1) var(--ntum-space-2);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font: inherit;
      font-size: var(--ntum-font-size-small);
    }
    .ntum-chip__remove {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 1.5rem;
      min-height: 1.5rem;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    .ntum-chip__remove:hover:not(:disabled) {
      background: var(--ntum-background);
    }
    .ntum-chip__remove svg {
      width: 0.875rem;
      height: 0.875rem;
      fill: none;
    }
    .ntum-chip__remove:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 1px;
    }
    .ntum-chip__remove:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  `,
})
export class NtumChipComponent {
  protected readonly xIcon = LucideX;
  @Input({ required: true }) public label!: string;
  @Input() public removable = false;
  @Input() public disabled = false;
  @Output() public readonly removed = new EventEmitter<void>();
}
