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

let nextConfirmationId = 0;

/** Native modal confirmation with an explicit safe cancel action. */
@Component({
  selector: 'ntum-confirmation-dialog',
  standalone: true,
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
      <h2 [id]="titleId">{{ title }}</h2>
      <p [id]="messageId">{{ message }}</p>
      <div class="ntum-confirmation-actions">
        <button type="button" class="ntum-confirmation-cancel" (click)="cancel()">
          {{ cancelLabel }}
        </button>
        <button
          type="button"
          class="ntum-confirmation-confirm"
          [class.ntum-confirmation-confirm--danger]="danger"
          (click)="confirm()"
        >
          {{ confirmLabel }}
        </button>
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
    .ntum-confirmation h2 {
      margin: 0 0 var(--ntum-space-3);
      font-size: var(--ntum-font-size-large);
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
    .ntum-confirmation-actions button {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      font: inherit;
      cursor: pointer;
    }
    .ntum-confirmation-cancel {
      background: var(--ntum-background);
      color: var(--ntum-foreground);
    }
    .ntum-confirmation-confirm {
      border-color: var(--ntum-primary) !important;
      background: var(--ntum-primary);
      color: var(--ntum-primary-foreground);
    }
    .ntum-confirmation-confirm--danger {
      border-color: var(--ntum-danger) !important;
      background: var(--ntum-danger);
      color: var(--ntum-danger-foreground);
    }
    .ntum-confirmation-actions button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumConfirmationDialogComponent implements AfterViewInit {
  @ViewChild('dialog') private dialog?: ElementRef<HTMLDialogElement>;
  @Input({ required: true }) public title!: string;
  @Input({ required: true }) public message!: string;
  @Input() public id = `ntum-confirmation-${++nextConfirmationId}`;
  @Input() public confirmLabel = 'Confirm';
  @Input() public cancelLabel = 'Cancel';
  @Input() public danger = false;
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
