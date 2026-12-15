import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Directive,
  ElementRef,
  HostListener,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';

let nextTooltipId = 0;

export type NtumTooltipVariant = 'neutral' | 'info' | 'warning' | 'success' | 'error';

/** A short, noninteractive hint available on hover and keyboard focus. */
@Component({
  selector: 'ntum-tooltip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ntum-tooltip-trigger"
      [class.ntum-tooltip-trigger--external]="external"
      [attr.tabindex]="external ? null : 0"
      [attr.aria-describedby]="external ? null : tooltipId"
      (mouseenter)="show()"
      (mouseleave)="leave()"
      (focus)="show()"
      (blur)="leave()"
      (keydown.escape)="dismiss()"
    >
      <span
        #projectedContent
        class="ntum-tooltip-projected"
        [class.ntum-tooltip-projected--external]="external"
        [class.ntum-tooltip--info]="external && variant === 'info'"
        [class.ntum-tooltip--warning]="external && variant === 'warning'"
        [class.ntum-tooltip--success]="external && variant === 'success'"
        [class.ntum-tooltip--error]="external && variant === 'error'"
        [attr.id]="external ? tooltipId : null"
        [attr.role]="external ? 'tooltip' : null"
        [hidden]="external && !visible"
        [style.top.px]="external ? top : null"
        [style.left.px]="external ? left : null"
        ><ng-content
      /></span>
      @if (!external) {
        <span
          class="ntum-tooltip-bubble"
          [class.ntum-tooltip--info]="variant === 'info'"
          [class.ntum-tooltip--warning]="variant === 'warning'"
          [class.ntum-tooltip--success]="variant === 'success'"
          [class.ntum-tooltip--error]="variant === 'error'"
          [id]="tooltipId"
          role="tooltip"
          [hidden]="!visible"
          >{{ text }}</span
        >
      }
    </span>
  `,
  styles: `
    .ntum-tooltip-trigger {
      position: relative;
      display: inline-block;
      border-radius: var(--ntum-radius-small);
    }
    .ntum-tooltip-trigger--external {
      display: contents;
    }
    .ntum-tooltip-trigger:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-tooltip-bubble,
    .ntum-tooltip-projected--external {
      position: absolute;
      z-index: var(--ntum-z-dropdown);
      width: max-content;
      max-width: min(20rem, calc(100vw - 1rem));
      padding: var(--ntum-space-2) var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-small);
      background: var(--ntum-foreground);
      color: var(--ntum-background);
      box-shadow: var(--ntum-shadow-overlay);
      font-size: var(--ntum-font-size-small);
      line-height: 1.4;
      pointer-events: none;
    }
    .ntum-tooltip-bubble {
      bottom: calc(100% + var(--ntum-space-2));
      left: 50%;
      transform: translateX(-50%);
    }
    .ntum-tooltip-projected--external {
      position: fixed;
    }
    .ntum-tooltip--info {
      border-color: var(--ntum-primary);
      background: color-mix(in srgb, var(--ntum-primary) 12%, var(--ntum-surface));
      color: var(--ntum-foreground);
    }
    .ntum-tooltip--warning {
      border-color: var(--ntum-warning);
      background: color-mix(in srgb, var(--ntum-warning) 14%, var(--ntum-surface));
      color: var(--ntum-foreground);
    }
    .ntum-tooltip--success {
      border-color: var(--ntum-success);
      background: color-mix(in srgb, var(--ntum-success) 12%, var(--ntum-surface));
      color: var(--ntum-foreground);
    }
    .ntum-tooltip--error {
      border-color: var(--ntum-danger);
      background: color-mix(in srgb, var(--ntum-danger) 12%, var(--ntum-surface));
      color: var(--ntum-foreground);
    }
    .ntum-tooltip-bubble[hidden],
    .ntum-tooltip-projected--external[hidden] {
      display: none;
    }
  `,
})
export class NtumTooltipComponent {
  @ViewChild('projectedContent') private projectedContent?: ElementRef<HTMLElement>;
  @Input() public text: string | null = null;
  @Input() public id = `ntum-tooltip-${++nextTooltipId}`;
  @Input() public variant: NtumTooltipVariant = 'neutral';
  protected visible = false;
  protected external = false;
  protected top = 0;
  protected left = 0;
  private dismissedByEscape = false;
  private readonly changeDetector = inject(ChangeDetectorRef);

  public get tooltipId(): string {
    return `${this.id}-hint`;
  }

  protected show(): void {
    if (!this.external && !this.dismissedByEscape) this.visible = true;
  }

  protected leave(): void {
    if (!this.external) this.hide();
  }

  protected dismiss(): void {
    this.visible = false;
    this.dismissedByEscape = true;
    this.changeDetector.markForCheck();
  }

  public attachExternal(): void {
    this.external = true;
    this.changeDetector.detectChanges();
  }

  public showFor(trigger: HTMLElement): void {
    if (this.dismissedByEscape) return;
    this.external = true;
    this.visible = true;
    this.changeDetector.markForCheck();
    requestAnimationFrame(() => this.positionFor(trigger));
  }

  public hide(): void {
    this.visible = false;
    this.dismissedByEscape = false;
    this.changeDetector.markForCheck();
  }

  public dismissExternal(): void {
    this.dismiss();
  }

  private positionFor(trigger: HTMLElement): void {
    if (!this.visible) return;
    const content = this.projectedContent?.nativeElement;
    if (!content) return;
    const triggerRect = trigger.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();
    const spacing = 8;
    const scale = this.viewportScale(trigger);
    const viewportWidth = window.innerWidth / scale;
    const viewportHeight = window.innerHeight / scale;
    const contentWidth = contentRect.width / scale;
    const contentHeight = contentRect.height / scale;
    const initialLeft = (triggerRect.left + triggerRect.width / 2) / scale - contentWidth / 2;
    const initialTop = triggerRect.top / scale - contentHeight - spacing;
    this.left = Math.min(
      Math.max(spacing, initialLeft),
      Math.max(spacing, viewportWidth - contentWidth - spacing),
    );
    this.top = Math.min(
      Math.max(spacing, initialTop < spacing ? triggerRect.bottom / scale + spacing : initialTop),
      Math.max(spacing, viewportHeight - contentHeight - spacing),
    );
    this.changeDetector.markForCheck();
  }

  private viewportScale(trigger: HTMLElement): number {
    const root = trigger.closest('app-root');
    if (!(root instanceof HTMLElement)) return 1;
    const zoom = Number.parseFloat(window.getComputedStyle(root).zoom);
    if (Number.isFinite(zoom) && zoom > 0) return zoom;
    return root.offsetWidth > 0 ? root.getBoundingClientRect().width / root.offsetWidth : 1;
  }
}

/** Connects a native button or ntum-button to a separate tooltip. */
@Directive({ selector: '[ntumTooltipTrigger]', standalone: true })
export class NtumTooltipTriggerDirective implements AfterViewInit, OnChanges, OnDestroy {
  @Input('ntumTooltipTrigger') public tooltip: NtumTooltipComponent | null = null;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private target: HTMLElement | null = null;
  private originalDescription: string | null = null;

  public ngAfterViewInit(): void {
    this.link();
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['tooltip'] && this.target) this.link();
  }

  public ngOnDestroy(): void {
    this.restoreDescription();
  }

  @HostListener('mouseenter')
  @HostListener('focusin')
  public show(): void {
    if (this.target) this.tooltip?.showFor(this.target);
  }

  @HostListener('mouseleave')
  @HostListener('focusout')
  public hide(): void {
    this.tooltip?.hide();
  }

  @HostListener('keydown.escape')
  public dismiss(): void {
    this.tooltip?.dismissExternal();
  }

  private link(): void {
    this.restoreDescription();
    if (!this.tooltip) return;
    const host = this.host.nativeElement;
    this.target = host.querySelector('button') ?? host;
    this.originalDescription = this.target.getAttribute('aria-describedby');
    const ids = this.originalDescription?.split(/\s+/).filter(Boolean) ?? [];
    if (!ids.includes(this.tooltip.tooltipId)) ids.push(this.tooltip.tooltipId);
    this.target.setAttribute('aria-describedby', ids.join(' '));
    this.tooltip.attachExternal();
  }

  private restoreDescription(): void {
    if (this.target) {
      if (this.originalDescription === null) this.target.removeAttribute('aria-describedby');
      else this.target.setAttribute('aria-describedby', this.originalDescription);
    }
    this.target = null;
    this.originalDescription = null;
  }
}
