import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

let nextTooltipId = 0;

/** A short, noninteractive hint available on hover and keyboard focus. */
@Component({
  selector: 'ntum-tooltip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ntum-tooltip-trigger"
      tabindex="0"
      [attr.aria-describedby]="tooltipId"
      (mouseenter)="show()"
      (mouseleave)="leave()"
      (focus)="show()"
      (blur)="leave()"
      (keydown.escape)="dismiss()"
    >
      <ng-content />
      <span class="ntum-tooltip-bubble" [id]="tooltipId" role="tooltip" [hidden]="!visible">{{
        text
      }}</span>
    </span>
  `,
  styles: `
    .ntum-tooltip-trigger {
      position: relative;
      display: inline-block;
      border-radius: var(--ntum-radius-small);
    }
    .ntum-tooltip-trigger:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-tooltip-bubble {
      position: absolute;
      z-index: var(--ntum-z-dropdown);
      bottom: calc(100% + var(--ntum-space-2));
      left: 50%;
      width: max-content;
      max-width: 16rem;
      padding: var(--ntum-space-2) var(--ntum-space-3);
      transform: translateX(-50%);
      border-radius: var(--ntum-radius-small);
      background: var(--ntum-foreground);
      color: var(--ntum-background);
      box-shadow: var(--ntum-shadow-overlay);
      font-size: var(--ntum-font-size-small);
      line-height: 1.4;
    }
    .ntum-tooltip-bubble[hidden] {
      display: none;
    }
  `,
})
export class NtumTooltipComponent {
  @Input({ required: true }) public text!: string;
  @Input() public id = `ntum-tooltip-${++nextTooltipId}`;
  protected visible = false;
  private dismissedByEscape = false;

  protected get tooltipId(): string {
    return `${this.id}-hint`;
  }

  protected show(): void {
    if (!this.dismissedByEscape) this.visible = true;
  }

  protected leave(): void {
    this.visible = false;
    this.dismissedByEscape = false;
  }

  protected dismiss(): void {
    this.visible = false;
    this.dismissedByEscape = true;
  }
}
