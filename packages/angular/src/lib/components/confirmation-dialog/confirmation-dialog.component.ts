import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { LucideDynamicIcon, LucideIconInput } from '@lucide/angular';
import { NtumAlertComponent, type NtumAlertVariant } from '../alert/alert.component';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';

let nextConfirmationId = 0;

export interface NtumConfirmationWarning {
  title: string;
  description?: string;
  variant?: NtumAlertVariant;
}

export interface NtumConfirmationImportant {
  label: string;
  message: string;
}

/** Native modal confirmation with an explicit safe cancel action. */
@Component({
  selector: 'ntum-confirmation-dialog',
  standalone: true,
  imports: [LucideDynamicIcon, NtumAlertComponent, NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      class="ntum-confirmation"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="messageId"
      (cancel)="onCancel($event)"
      (close)="onNativeClose()"
    >
      <div class="ntum-confirmation-heading">
        @if (icon) {
          <svg [lucideIcon]="icon" aria-hidden="true"></svg>
        }
        <h2 [id]="titleId">{{ title }}</h2>
      </div>
      @if (warning) {
        <ntum-alert [title]="warning.title" [variant]="warning.variant ?? 'warning'">
          {{ warning.description }}
        </ntum-alert>
      }
      @if (important) {
        <div class="ntum-confirmation-important">
          <strong>{{ important.label }}</strong><span>{{ important.message }}</span>
        </div>
      }
      <p [id]="messageId">{{ message }}</p>
      <div class="ntum-confirmation-actions">
        <ntum-button [variant]="outlineVariant" (click)="cancel()">
          {{ cancelLabel }}
        </ntum-button>
        <ntum-button [variant]="resolvedConfirmVariant" (click)="confirm()">
          {{ confirmLabel }}
        </ntum-button>
      </div>
    </dialog>
  `,
  styles: `
    .ntum-confirmation {
      width: min(28rem, calc(100vw - 2rem));
      max-height: 85vh;
      padding: var(--ntum-space-5);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-confirmation::backdrop {
      background: rgb(15 23 42 / 0.6);
    }
    .ntum-confirmation-heading {
      display: flex;
      align-items: center;
      gap: var(--ntum-space-3);
      margin-bottom: var(--ntum-space-3);
    }
    .ntum-confirmation-heading svg {
      width: 1.5rem;
      height: 1.5rem;
      color: var(--ntum-primary);
      flex: none;
    }
    .ntum-confirmation h2 {
      margin: 0;
      font-size: var(--ntum-font-size-large);
    }
    .ntum-confirmation-important {
      display: grid;
      gap: var(--ntum-space-1);
      margin: var(--ntum-space-3) 0;
      color: var(--ntum-danger);
    }
    .ntum-confirmation ntum-alert {
      display: block;
      margin-bottom: var(--ntum-space-3);
    }
    .ntum-confirmation p {
      margin: 0;
      line-height: 1.5;
    }
    .ntum-confirmation-actions {
      display: flex;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: var(--ntum-space-2);
      margin-top: var(--ntum-space-5);
    }
  `,
})
export class NtumConfirmationDialogComponent implements AfterViewInit {
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  @ViewChild('dialog') private dialog?: ElementRef<HTMLDialogElement>;
  @Input({ required: true }) public title!: string;
  @Input({ required: true }) public message!: string;
  @Input() public id = `ntum-confirmation-${++nextConfirmationId}`;
  @Input() public confirmLabel = 'Confirm';
  @Input() public cancelLabel = 'Cancel';
  @Input() public danger = false;
  @Input() public confirmVariant: NtumButtonVariant.Primary | NtumButtonVariant.Danger | null =
    null;
  @Input() public icon: LucideIconInput | null = null;
  @Input() public warning: NtumConfirmationWarning | null = null;
  @Input() public important: NtumConfirmationImportant | null = null;
  @Output() public readonly openChange = new EventEmitter<boolean>();
  @Output() public readonly confirmed = new EventEmitter<void>();
  @Output() public readonly cancelled = new EventEmitter<void>();
  private isOpen = false;
  private returnFocus: HTMLElement | null = null;

  @Input()
  public set open(value: boolean) {
    this.isOpen = value;
    this.syncDialog();
  }
  public get open(): boolean {
    return this.isOpen;
  }
  protected get titleId(): string {
    return `${this.id}-title`;
  }
  protected get messageId(): string {
    return `${this.id}-message`;
  }
  protected get resolvedConfirmVariant(): NtumButtonVariant {
    return (
      this.confirmVariant ?? (this.danger ? NtumButtonVariant.Danger : NtumButtonVariant.Primary)
    );
  }
  public ngAfterViewInit(): void {
    this.syncDialog();
  }

  protected confirm(): void {
    this.complete(true);
  }
  protected cancel(): void {
    this.complete(false);
  }
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.cancel();
  }
  protected onNativeClose(): void {
    if (this.isOpen) this.complete(false);
    else this.restoreFocus();
  }

  private complete(accepted: boolean): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.openChange.emit(false);
    if (accepted) this.confirmed.emit();
    else this.cancelled.emit();
    const element = this.dialog?.nativeElement;
    if (element?.open && typeof element.close === 'function') element.close();
    else element?.removeAttribute('open');
    this.restoreFocus();
  }

  private syncDialog(): void {
    const element = this.dialog?.nativeElement;
    if (!element) return;
    if (this.isOpen && !element.open) {
      this.returnFocus = element.ownerDocument.activeElement as HTMLElement | null;
      if (typeof element.showModal === 'function') element.showModal();
      else element.setAttribute('open', '');
    } else if (!this.isOpen && element.open) {
      if (typeof element.close === 'function') element.close();
      else element.removeAttribute('open');
      this.restoreFocus();
    }
  }

  private restoreFocus(): void {
    this.returnFocus?.focus();
    this.returnFocus = null;
  }
}
