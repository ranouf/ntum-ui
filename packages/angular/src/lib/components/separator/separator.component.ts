import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A horizontal or vertical separator, optionally hidden from assistive technology. */
@Component({
  selector: 'ntum-separator',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ntum-separator"
      [class.ntum-separator--vertical]="orientation === 'vertical'"
      [attr.role]="decorative ? 'none' : 'separator'"
      [attr.aria-orientation]="!decorative && orientation === 'vertical' ? 'vertical' : null"
    ></div>
  `,
  styles: `
    .ntum-separator {
      width: 100%;
      height: 1px;
      background: var(--ntum-border);
    }
    .ntum-separator--vertical {
      width: 1px;
      height: 100%;
      min-height: 1rem;
    }
  `,
})
export class NtumSeparatorComponent {
  @Input() public orientation: 'horizontal' | 'vertical' = 'horizontal';
  @Input() public decorative = false;
}
