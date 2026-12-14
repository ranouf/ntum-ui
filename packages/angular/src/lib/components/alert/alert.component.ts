import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Static contextual message; errors are announced assertively. */
@Component({
  selector: 'ntum-alert',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ntum-alert"
      [class.ntum-alert--success]="variant === 'success'"
      [class.ntum-alert--warning]="variant === 'warning'"
      [class.ntum-alert--danger]="variant === 'danger'"
      [attr.role]="variant === 'danger' ? 'alert' : 'status'"
    >
      <strong class="ntum-alert-title">{{ title }}</strong>
      <div class="ntum-alert-content"><ng-content /></div>
    </div>
  `,
  styles: `
    .ntum-alert {
      display: grid;
      gap: var(--ntum-space-1);
      padding: var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-left: 0.25rem solid var(--ntum-primary);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
    }
    .ntum-alert--success {
      border-left-color: var(--ntum-success);
    }
    .ntum-alert--warning {
      border-left-color: var(--ntum-warning);
    }
    .ntum-alert--danger {
      border-left-color: var(--ntum-danger);
    }
    .ntum-alert-title {
      font-weight: 700;
    }
    .ntum-alert-content {
      line-height: 1.5;
    }
  `,
})
export class NtumAlertComponent {
  @Input({ required: true }) public title!: string;
  @Input() public variant: 'info' | 'success' | 'warning' | 'danger' = 'info';
}
