import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
} from '@angular/core';
import { LucideDynamicIcon, LucideIconInput, LucideX } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';

export type NtumAlertVariant =
  'info' | 'success' | 'warning' | 'danger' | 'error' | 'neutral' | 'selection' | 'accent';

/** Contextual feedback with optional icon and dismiss action. */
@Component({
  selector: 'ntum-alert',
  standalone: true,
  imports: [LucideDynamicIcon, NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible) {
      <div
        class="ntum-alert"
        [class.ntum-alert--success]="variant === 'success'"
        [class.ntum-alert--warning]="variant === 'warning'"
        [class.ntum-alert--danger]="variant === 'danger' || variant === 'error'"
        [class.ntum-alert--neutral]="variant === 'neutral'"
        [class.ntum-alert--selection]="variant === 'selection'"
        [class.ntum-alert--accent]="variant === 'accent'"
        [attr.data-variant]="variant"
        [attr.role]="variant === 'danger' || variant === 'error' ? 'alert' : 'status'"
      >
        @if (icon) {
          <svg class="ntum-alert-icon" [lucideIcon]="icon" aria-hidden="true"></svg>
        }
        <div class="ntum-alert-body">
          @if (title) {
            <strong class="ntum-alert-title">{{ title }}</strong>
          }
          <div class="ntum-alert-content"><ng-content /></div>
        </div>
        @if (dismissible) {
          <ntum-button
            [variant]="outlineVariant"
            [icon]="closeIcon"
            [label]="dismissLabel"
            (click)="dismiss()"
          />
        }
      </div>
    }
  `,
  styles: `
    .ntum-alert {
      display: flex;
      align-items: flex-start;
      gap: var(--ntum-space-3);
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
    .ntum-alert--neutral {
      border-left-color: var(--ntum-muted);
    }
    .ntum-alert--selection {
      border-left-color: var(--ntum-secondary);
    }
    .ntum-alert--accent {
      border-left-color: var(--ntum-primary);
    }
    .ntum-alert-icon {
      width: 1.25rem;
      height: 1.25rem;
      flex: none;
    }
    .ntum-alert-body {
      display: grid;
      flex: 1;
      min-width: 0;
      gap: var(--ntum-space-1);
    }
    .ntum-alert-title {
      font-weight: 700;
    }
    .ntum-alert-content {
      line-height: 1.5;
    }
  `,
})
export class NtumAlertComponent implements OnChanges, OnDestroy {
  @Input() public title: string | null = null;
  @Input() public variant: NtumAlertVariant = 'info';
  @Input() public icon: LucideIconInput | null = null;
  @Input({ transform: booleanAttribute }) public dismissible = false;
  @Input() public dismissLabel = 'Dismiss alert';
  @Input() public delayClose: number | null = null;
  @Output() public readonly dismissed = new EventEmitter<void>();

  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected readonly closeIcon = LucideX;
  protected visible = true;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly changeDetector = inject(ChangeDetectorRef);

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['delayClose']) this.scheduleClose();
  }

  public ngOnDestroy(): void {
    this.clearTimer();
  }

  public dismiss(): void {
    if (!this.visible) return;
    this.clearTimer();
    this.visible = false;
    this.dismissed.emit();
    this.changeDetector.markForCheck();
  }

  private scheduleClose(): void {
    this.clearTimer();
    if (!this.visible || this.delayClose === null || this.delayClose <= 0) return;
    this.timer = setTimeout(() => this.dismiss(), this.delayClose);
  }

  private clearTimer(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}
