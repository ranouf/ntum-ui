import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A native navigation link with theme-aware focus treatment. */
@Component({
  selector: 'ntum-link',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      class="ntum-link"
      [class.ntum-link--muted]="variant === 'muted'"
      [href]="href"
      [attr.aria-current]="current"
      ><ng-content
    /></a>
  `,
  styles: `
    .ntum-link {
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
  `,
})
export class NtumLinkComponent {
  @Input({ required: true }) public href!: string;
  @Input() public variant: 'default' | 'muted' = 'default';
  @Input() public current: 'page' | 'step' | null = null;
}
