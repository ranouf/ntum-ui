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

let nextDialogId = 0;

/** Native modal dialog with an accessible title and focus restoration. */
@Component({
  selector: 'ntum-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      class="ntum-dialog"
      [class.ntum-dialog--large]="size === 'large'"
      [attr.aria-labelledby]="titleId"
      (cancel)="onCancel($event)"
      (close)="onNativeClose()"
    >
      <div class="ntum-dialog-surface">
        <header class="ntum-dialog-header">
          <h2 [id]="titleId">{{ title }}</h2>
          <button
            type="button"
            class="ntum-dialog-close"
            [attr.aria-label]="'Close ' + title"
            (click)="dismiss()"
          >
            ×
          </button>
        </header>
        <div class="ntum-dialog-content"><ng-content /></div>
      </div>
    </dialog>
  `,
  styles: `
    .ntum-dialog {
      width: min(32rem, calc(100vw - 2rem));
      max-height: min(85vh, 48rem);
      padding: 0;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-dialog--large {
      width: min(48rem, calc(100vw - 2rem));
    }
    .ntum-dialog::backdrop {
      background: rgb(15 23 42 / 0.6);
    }
    .ntum-dialog-surface {
      display: grid;
      gap: var(--ntum-space-4);
      padding: var(--ntum-space-5);
    }
    .ntum-dialog-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--ntum-space-4);
    }
    .ntum-dialog-header h2 {
      margin: 0;
      font-size: var(--ntum-font-size-large);
    }
    .ntum-dialog-close {
      display: grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      border: 0;
      border-radius: var(--ntum-radius-small);
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 1.5rem;
      cursor: pointer;
    }
    .ntum-dialog-close:hover {
      background: var(--ntum-surface);
    }
    .ntum-dialog-close:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-dialog-content {
      min-width: 0;
      overflow: auto;
      line-height: 1.5;
    }
  `,
})
export class NtumDialogComponent implements AfterViewInit {
  @ViewChild('dialog') private dialog?: ElementRef<HTMLDialogElement>;
  @Input({ required: true }) public title!: string;
  @Input() public id = `ntum-dialog-${++nextDialogId}`;
  @Input() public size: 'medium' | 'large' = 'medium';
  @Output() public readonly openChange = new EventEmitter<boolean>();
  @Output() public readonly dismissed = new EventEmitter<void>();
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

  public ngAfterViewInit(): void {
    this.syncDialog();
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.dismiss();
  }

  protected onNativeClose(): void {
    if (this.isOpen) {
      this.isOpen = false;
      this.openChange.emit(false);
      this.dismissed.emit();
    }
    this.restoreFocus();
  }

  protected dismiss(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.openChange.emit(false);
    this.dismissed.emit();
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
