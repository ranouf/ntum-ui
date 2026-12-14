import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export interface NtumSidebarItem {
  id: string;
  label: string;
  href: string;
}

/** Native sidebar navigation with current-page semantics. */
@Component({
  selector: 'ntum-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="ntum-sidebar" [attr.aria-label]="label">
      <ul>
        @for (item of items; track item.id) {
          <li>
            <a [href]="item.href" [attr.aria-current]="item.id === currentId ? 'page' : null">{{
              item.label
            }}</a>
          </li>
        }
      </ul>
    </nav>
  `,
  styles: `
    .ntum-sidebar {
      width: min(16rem, 100%);
      padding: var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
    }
    .ntum-sidebar ul {
      display: grid;
      gap: var(--ntum-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .ntum-sidebar a {
      display: block;
      padding: var(--ntum-space-2) var(--ntum-space-3);
      border-radius: var(--ntum-radius-small);
      color: inherit;
      text-decoration: none;
    }
    .ntum-sidebar a:hover,
    .ntum-sidebar a[aria-current='page'] {
      background: var(--ntum-background);
      color: var(--ntum-primary);
    }
    .ntum-sidebar a:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumSidebarComponent {
  @Input({ required: true }) public label!: string;
  @Input() public items: readonly NtumSidebarItem[] = [];
  @Input() public currentId = '';
}
