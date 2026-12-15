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
import { LucideX } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';

let nextDrawerId = 0;

/** Native modal side panel with focus and Escape behavior. */
@Component({
  selector: 'ntum-drawer',
  standalone: true,
  imports: [NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      class="ntum-drawer"
      [class.ntum-drawer--left]="side === 'left'"
      [attr.aria-labelledby]="titleId"
      (cancel)="onCancel($event)"
      (close)="onNativeClose()"
    >
      <header class="ntum-drawer-header">
        <h2 [id]="titleId">{{ title }}</h2>
        <ntum-button
          [variant]="outlineVariant"
          [size]="smallSize"
          [icon]="closeIcon"
          [label]="'Close ' + title"
          (click)="dismiss()"
        />
      </header>
      <div class="ntum-drawer-content"><ng-content /></div>
    </dialog>
  `,
  styles: `
    .ntum-drawer {
      position: fixed;
      inset: 0 0 0 auto;
      width: min(24rem, 100vw);
      height: 100vh;
      max-height: 100vh;
      margin: 0 0 0 auto;
      padding: var(--ntum-space-5);
      border: 0;
      border-left: 1px solid var(--ntum-border);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-drawer--left {
      inset: 0 auto 0 0;
      margin: 0 auto 0 0;
      border-left: 0;
      border-right: 1px solid var(--ntum-border);
    }
    .ntum-drawer::backdrop {
      background: rgb(15 23 42 / 0.6);
    }
    .ntum-drawer-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--ntum-space-3);
    }
    .ntum-drawer-header h2 {
      margin: 0;
      font-size: var(--ntum-font-size-large);
    }
    .ntum-drawer-content {
      margin-top: var(--ntum-space-5);
      line-height: 1.5;
    }
  `,
})
export class NtumDrawerComponent implements AfterViewInit {
  protected readonly closeIcon = LucideX;
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected readonly smallSize = NtumButtonSize.Small;
  @ViewChild('dialog') private dialog?: ElementRef<HTMLDialogElement>;
  @Input({ required: true }) public title!: string;
  @Input() public id = `ntum-drawer-${++nextDrawerId}`;
  @Input() public side: 'left' | 'right' = 'right';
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
