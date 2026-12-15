import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { LucideDynamicIcon, LucideIconInput } from '@lucide/angular';

export type NtumIconVariant = 'default' | 'neutral' | 'inverse' | 'modal-header';

/** A Lucide icon or a projected glyph. Meaningful icons need decorative=false and a label. */
@Component({
  selector: 'ntum-icon',
  standalone: true,
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ntum-icon"
      [attr.data-variant]="variant"
      [style.--ntum-icon-size]="size + 'px'"
      [attr.role]="decorative || !label.trim() ? null : 'img'"
      [attr.aria-hidden]="decorative || !label.trim() ? 'true' : null"
      [attr.aria-label]="decorative || !label.trim() ? null : label"
    >
      @if (resolvedIcon) {
        <svg class="ntum-icon__glyph" [lucideIcon]="resolvedIcon" [strokeWidth]="strokeWidth"></svg>
      } @else {
        <ng-content />
      }
    </span>
  `,
  styles: `
    .ntum-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--ntum-icon-size);
      height: var(--ntum-icon-size);
      color: inherit;
      line-height: 1;
      vertical-align: middle;
    }
    .ntum-icon__glyph {
      width: 100%;
      height: 100%;
      fill: none;
      stroke: currentColor;
      flex: none;
    }
    .ntum-icon[data-variant='neutral'],
    .ntum-icon[data-variant='inverse'],
    .ntum-icon[data-variant='modal-header'] {
      width: 2.5rem;
      height: 2.5rem;
    }
    .ntum-icon[data-variant='neutral'],
    .ntum-icon[data-variant='inverse'] {
      border-radius: 999px;
    }
    .ntum-icon[data-variant='neutral'] {
      color: var(--ntum-foreground);
      background: color-mix(in srgb, var(--ntum-foreground) 10%, transparent);
    }
    .ntum-icon[data-variant='inverse'] {
      color: var(--ntum-primary-foreground);
      background: var(--ntum-primary);
    }
    .ntum-icon[data-variant='modal-header'] {
      width: 3rem;
      height: 3rem;
      color: var(--ntum-primary-foreground);
      background: color-mix(in srgb, var(--ntum-primary-foreground) 14%, transparent);
      border-radius: var(--ntum-radius);
    }
    .ntum-icon:not([data-variant='default']) .ntum-icon__glyph {
      width: 1.25rem;
      height: 1.25rem;
    }
  `,
})
export class NtumIconComponent {
  /** Pass a Lucide icon class or data. String names require provideLucideIcons in the consumer. */
  @Input() public icon: LucideIconInput | null = null;
  /** Alias for reference components that use name. */
  @Input() public name: LucideIconInput | null = null;
  @Input() public size = 16;
  @Input() public strokeWidth = 2;
  @Input() public variant: NtumIconVariant = 'default';
  @Input() public decorative = true;
  @Input() public label = '';

  protected get resolvedIcon(): LucideIconInput | null {
    return this.icon ?? this.name;
  }
}
