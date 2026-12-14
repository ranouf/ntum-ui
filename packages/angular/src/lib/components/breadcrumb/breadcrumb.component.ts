import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export interface NtumBreadcrumbItem {
  label: string;
  href?: string;
}

/** Native breadcrumb navigation with the final item marked as the current page. */
@Component({
  selector: 'ntum-breadcrumb',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="ntum-breadcrumb" [attr.aria-label]="label">
      <ol>
        @for (item of items; track $index; let last = $last) {
          <li>
            @if (last) {
              <span aria-current="page">{{ item.label }}</span>
            } @else if (item.href) {
              <a [href]="item.href">{{ item.label }}</a>
            } @else {
              <span>{{ item.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    .ntum-breadcrumb {
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-breadcrumb ol {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ntum-space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .ntum-breadcrumb li + li::before {
      content: '/';
      margin-right: var(--ntum-space-2);
      color: var(--ntum-muted);
    }
    .ntum-breadcrumb a {
      color: var(--ntum-primary);
      text-underline-offset: 0.2em;
    }
    .ntum-breadcrumb a:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
      border-radius: var(--ntum-radius-small);
    }
    .ntum-breadcrumb [aria-current='page'] {
      font-weight: 600;
    }
  `,
})
export class NtumBreadcrumbComponent {
  @Input() public label = 'Breadcrumb';
  @Input() public items: readonly NtumBreadcrumbItem[] = [];
}
