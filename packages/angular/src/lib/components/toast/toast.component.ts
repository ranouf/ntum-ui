import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';

/** Controlled transient notification with a named dismiss action. */
@Component({
  selector: 'ntum-toast',
  standalone: true,
  imports: [NtumButtonComponent],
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
          <ntum-button
            [variant]="outlineVariant"
            [size]="smallSize"
            [icon]="closeIcon"
            [label]="'Dismiss ' + title"
            (click)="dismiss()"
          />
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
  `,
})
export class NtumToastComponent {
  protected readonly closeIcon = LucideX;
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected readonly smallSize = NtumButtonSize.Small;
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
