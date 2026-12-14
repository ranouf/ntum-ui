import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/** Controlled transient notification with a named dismiss action. */
@Component({
  selector: 'ntum-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible) {
      <div
        class="ntum-toast"
        [class.ntum-toast--success]="variant === 'success'"
        [class.ntum-toast--warning]="variant === 'warning'"
        [class.ntum-toast--danger]="variant === 'danger'"
        [attr.role]="variant === 'danger' ? 'alert' : 'status'"
      >
        <div class="ntum-toast-body">
          <strong>{{ title }}</strong>
          @if (message) {
            <span>{{ message }}</span>
          }
        </div>
        @if (dismissible) {
          <button
            type="button"
            class="ntum-toast-dismiss"
            [attr.aria-label]="'Dismiss ' + title"
            (click)="dismiss()"
          >
            ×
          </button>
        }
      </div>
    }
  `,
  styles: `
    .ntum-toast {
      display: flex;
      align-items: flex-start;
      gap: var(--ntum-space-3);
      width: min(24rem, 100%);
      padding: var(--ntum-space-3) var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-left: 0.25rem solid var(--ntum-primary);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-toast--success {
      border-left-color: var(--ntum-success);
    }
    .ntum-toast--warning {
      border-left-color: var(--ntum-warning);
    }
    .ntum-toast--danger {
      border-left-color: var(--ntum-danger);
    }
    .ntum-toast-body {
      display: grid;
      gap: var(--ntum-space-1);
      flex: 1;
      line-height: 1.4;
    }
    .ntum-toast-dismiss {
      display: grid;
      place-items: center;
      width: 1.5rem;
      height: 1.5rem;
      border: 0;
      border-radius: var(--ntum-radius-small);
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 1.25rem;
      cursor: pointer;
    }
    .ntum-toast-dismiss:hover {
      background: var(--ntum-surface);
    }
    .ntum-toast-dismiss:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumToastComponent {
  @Input({ required: true }) public title!: string;
  @Input() public message = '';
  @Input() public variant: 'info' | 'success' | 'warning' | 'danger' = 'info';
  @Input() public visible = true;
  @Input() public dismissible = true;
  @Output() public readonly visibleChange = new EventEmitter<boolean>();
  @Output() public readonly dismissed = new EventEmitter<void>();

  protected dismiss(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.dismissed.emit();
  }
}
