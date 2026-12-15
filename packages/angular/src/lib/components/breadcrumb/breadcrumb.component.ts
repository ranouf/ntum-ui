import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { EventEmitter, Output } from '@angular/core';
import { LucideArrowLeft, type LucideIconInput } from '@lucide/angular';
import { NtumIconComponent } from '../icon/icon.component';

export interface NtumBreadcrumbItem {
  label: string;
  href?: string;
}

/** Structural shape accepted from Angular's RouterStateSnapshot.root. */
export interface NtumBreadcrumbRouteSnapshot {
  data?: Readonly<Record<string, unknown>>;
  url?: readonly { path: string }[];
  firstChild?: NtumBreadcrumbRouteSnapshot | null;
  pathFromRoot?: readonly NtumBreadcrumbRouteSnapshot[];
}

/** Native breadcrumb navigation with the final item marked as the current page. */
@Component({
  selector: 'ntum-breadcrumb',
  standalone: true,
  imports: [NtumIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      class="ntum-breadcrumb"
      [class.ntum-breadcrumb--route]="!!routeSnapshot"
      [attr.aria-label]="label"
    >
      <ol>
        @if (routeSnapshot && showDashboardLink) {
          <li class="ntum-breadcrumb-dashboard">
            <a [href]="dashboardHref" (click)="onNavigate($event, dashboardHref)">
              <ntum-icon [icon]="backIcon" />{{ dashboardLabel }}
            </a>
          </li>
        }
        @for (item of displayItems; track $index; let last = $last) {
          <li>
            @if (last) {
              <span aria-current="page">
                @if (icon) {
                  <ntum-icon [icon]="icon" />
                }
                {{ item.label }}
              </span>
            } @else if (item.href) {
              <a [href]="item.href" (click)="onNavigate($event, item.href)">{{ item.label }}</a>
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
    .ntum-breadcrumb-dashboard a,
    .ntum-breadcrumb [aria-current='page'] {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-1);
    }
    .ntum-breadcrumb-dashboard ntum-icon {
      display: inline-flex;
    }
    .ntum-breadcrumb a:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
      border-radius: var(--ntum-radius-small);
    }
    .ntum-breadcrumb [aria-current='page'] {
      font-weight: 600;
    }
    .ntum-breadcrumb--route [aria-current='page'] {
      color: var(--ntum-primary);
    }
  `,
})
export class NtumBreadcrumbComponent {
  protected readonly backIcon = LucideArrowLeft;
  @Input() public label = 'Breadcrumb';
  @Input() public items: readonly NtumBreadcrumbItem[] = [];
  @Input() public routeSnapshot: NtumBreadcrumbRouteSnapshot | null = null;
  @Input() public showDashboardLink = true;
  @Input() public dashboardHref = '/secured/dashboard';
  @Input() public dashboardLabel = 'Dashboard';
  @Input() public titleMap: Readonly<Record<string, string>> = {};
  @Input() public icon: LucideIconInput | null = null;
  @Output() public readonly navigate = new EventEmitter<string>();

  protected get displayItems(): readonly NtumBreadcrumbItem[] {
    if (!this.routeSnapshot) return this.items;
    const titled: NtumBreadcrumbItem[] = [];
    const path: string[] = [];
    let route: NtumBreadcrumbRouteSnapshot | null = this.routeSnapshot;
    while (route) {
      path.push(...(route.url ?? []).map((segment) => segment.path).filter(Boolean));
      const title = route.data?.['title'];
      if (typeof title === 'string' && title) {
        const segments = route.pathFromRoot
          ? route.pathFromRoot.flatMap((snapshot) =>
              (snapshot.url ?? []).map((segment) => segment.path),
            )
          : path;
        titled.push({
          label: this.titleMap[title] ?? title,
          href: segments.length ? `/${segments.join('/')}` : undefined,
        });
      }
      route = route.firstChild ?? null;
    }
    return titled;
  }

  protected onNavigate(event: MouseEvent, href: string): void {
    if (
      !this.navigate.observed ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    this.navigate.emit(href);
  }
}
