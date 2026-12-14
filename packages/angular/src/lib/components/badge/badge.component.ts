import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A short, noninteractive status label. */
@Component({
  selector: 'ntum-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ntum-badge"
      [class.ntum-badge--success]="variant === 'success'"
      [class.ntum-badge--warning]="variant === 'warning'"
      [class.ntum-badge--danger]="variant === 'danger'"
      ><ng-content
    /></span>
  `,
  styles: `
    .ntum-badge {
      display: inline-flex;
      align-items: center;
      padding: var(--ntum-space-1) var(--ntum-space-2);
      border-radius: var(--ntum-radius-small);
      background: var(--ntum-secondary);
      color: var(--ntum-secondary-foreground);
      font: inherit;
      font-size: var(--ntum-font-size-small);
      font-weight: 600;
      line-height: 1.2;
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
  `,
})
export class NtumBadgeComponent {
  @Input() public variant: 'neutral' | 'success' | 'warning' | 'danger' = 'neutral';
}
