import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  inject,
  Input,
  Output,
  ViewChild,
} from '@angular/core';

let nextPopoverId = 0;

/** Button-triggered nonmodal panel with Escape and outside-click dismissal. */
@Component({
  selector: 'ntum-popover',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-popover">
      <button
        #trigger
        type="button"
        class="ntum-popover-trigger"
        aria-haspopup="dialog"
        [attr.aria-expanded]="open"
        [attr.aria-controls]="panelId"
        (click)="toggle()"
      >
        {{ label }}
      </button>
      <div
        #panel
        class="ntum-popover-panel"
        role="dialog"
        [id]="panelId"
        [attr.aria-label]="label"
        [hidden]="!open"
        tabindex="-1"
        (keydown.escape)="close(true)"
      >
        <ng-content />
      </div>
    </div>
  `,
  styles: `
    .ntum-popover {
      position: relative;
      display: inline-block;
    }
    .ntum-popover-trigger {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-popover-panel {
      position: absolute;
      z-index: var(--ntum-z-dropdown);
      top: calc(100% + var(--ntum-space-2));
      left: 0;
      min-width: 12rem;
      max-width: min(20rem, calc(100vw - 2rem));
      padding: var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      box-shadow: var(--ntum-shadow-overlay);
    }
    .ntum-popover-panel[hidden] {
      display: none;
    }
    .ntum-popover-trigger:focus-visible,
    .ntum-popover-panel:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumPopoverComponent {
  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-popover-${++nextPopoverId}`;
  @Input() public open = false;
  @Output() public readonly openChange = new EventEmitter<boolean>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected get panelId(): string {
    return `${this.id}-panel`;
  }
  protected toggle(): void {
    this.open = !this.open;
    this.openChange.emit(this.open);
    if (this.open)
      setTimeout(() => {
        if (this.open) this.panel?.nativeElement.focus();
      });
  }
  protected close(restoreFocus: boolean): void {
    if (!this.open) return;
    this.open = false;
    this.openChange.emit(false);
    if (restoreFocus) this.trigger?.nativeElement.focus();
  }
  @HostListener('document:pointerdown', ['$event'])
  protected onDocumentPointerDown(event: PointerEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node | null))
      this.close(false);
  }
}
