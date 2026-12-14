import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A wrapper for application-supplied glyphs or SVGs. Set decorative to false and provide a label for meaningful icons. */
@Component({
  selector: 'ntum-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ntum-icon"
      [attr.role]="decorative || !label.trim() ? null : 'img'"
      [attr.aria-hidden]="decorative || !label.trim() ? 'true' : null"
      [attr.aria-label]="decorative || !label.trim() ? null : label"
      ><ng-content
    /></span>
  `,
  styles: `
    .ntum-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1em;
      height: 1em;
      color: inherit;
      line-height: 1;
    }
    .ntum-icon svg {
      width: 100%;
      height: 100%;
      fill: currentColor;
    }
  `,
})
export class NtumIconComponent {
  @Input() public decorative = true;
  @Input() public label = '';
}
