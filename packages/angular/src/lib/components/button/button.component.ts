import {
  AfterContentChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostBinding,
  Input,
  ViewChild,
} from '@angular/core';
import { LucideDynamicIcon, LucideIconInput, LucideLoaderCircle } from '@lucide/angular';
import { NtumButtonSize, NtumButtonVariant } from './button.types';

@Component({
  selector: 'ntum-button',
  standalone: true,
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      [type]="type"
      class="ntum-button select-none"
      [class.ntum-button--secondary]="variant === variants.Secondary"
      [class.ntum-button--outline]="variant === variants.Outline"
      [class.ntum-button--ghost]="variant === variants.Ghost"
      [class.ntum-button--danger]="variant === variants.Danger"
      [class.ntum-button--menu]="variant === variants.Menu"
      [class.ntum-button--small]="size === sizes.Small"
      [class.ntum-button--large]="size === sizes.Large"
      [class.ntum-button--icon-only]="iconOnly"
      [class.ntum-button--full-width]="fullWidth"
      [disabled]="disabled || loading"
      [attr.aria-busy]="loading"
      [attr.aria-label]="label || null"
      [attr.aria-current]="ariaCurrent"
      [attr.aria-pressed]="ariaPressed"
      [attr.aria-haspopup]="ariaHaspopup"
      [attr.aria-expanded]="ariaExpanded"
      [attr.aria-controls]="ariaControls"
      [attr.role]="nativeRole"
      [attr.tabindex]="tabIndex"
    >
      @if (loading) {
        <svg
          class="ntum-button-icon ntum-button-spinner"
          [lucideIcon]="loaderIcon"
          aria-hidden="true"
        ></svg>
      } @else if (icon) {
        <svg class="ntum-button-icon" [lucideIcon]="icon" aria-hidden="true"></svg>
      }
      <span #contentRef class="ntum-button-content"><ng-content /></span>
    </button>
  `,
  styles: `
    .ntum-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--ntum-space-2);
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-4);
      border: 1px solid transparent;
      border-radius: var(--ntum-radius);
      background: var(--ntum-primary);
      color: var(--ntum-primary-foreground);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color var(--ntum-transition),
        opacity var(--ntum-transition);
    }
    .ntum-button:hover:not(:disabled) {
      opacity: 0.88;
    }
    .ntum-button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .ntum-button--secondary {
      background: var(--ntum-secondary);
      color: var(--ntum-secondary-foreground);
    }
    .ntum-button--outline {
      border-color: var(--ntum-border);
      background: transparent;
      color: var(--ntum-foreground);
    }
    .ntum-button--ghost {
      background: transparent;
      color: var(--ntum-foreground);
    }
    .ntum-button--ghost:hover:not(:disabled) {
      background: var(--ntum-surface);
      opacity: 1;
    }
    .ntum-button--danger {
      background: var(--ntum-danger);
      color: var(--ntum-danger-foreground);
    }
    .ntum-button--menu {
      width: 100%;
      min-height: 2.125rem;
      justify-content: flex-start;
      padding: 0 var(--ntum-space-3);
      border-color: transparent;
      background: transparent;
      color: var(--ntum-foreground);
      font-weight: 400;
      text-align: left;
    }
    .ntum-button--menu:hover:not(:disabled) {
      background: var(--ntum-surface);
      opacity: 1;
    }
    .ntum-button--small {
      min-height: var(--ntum-control-height-small);
      padding: 0 var(--ntum-space-3);
    }
    .ntum-button--large {
      min-height: var(--ntum-control-height-large);
      padding: 0 var(--ntum-space-5);
    }
    .ntum-button-icon {
      width: 1.1em;
      height: 1.1em;
      flex: none;
    }
    .ntum-button-spinner {
      animation: ntum-button-spin 1s linear infinite;
    }
    .ntum-button-content {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-2);
    }
    .ntum-button--icon-only {
      width: var(--ntum-control-height);
      padding: 0;
    }
    .ntum-button--icon-only.ntum-button--small {
      width: var(--ntum-control-height-small);
    }
    .ntum-button--icon-only.ntum-button--large {
      width: var(--ntum-control-height-large);
    }
    .ntum-button--full-width {
      width: 100%;
    }
    @keyframes ntum-button-spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class NtumButtonComponent implements AfterContentChecked {
  @ViewChild('contentRef', { static: true }) private contentRef!: ElementRef<HTMLElement>;
  @Input() public variant: NtumButtonVariant = NtumButtonVariant.Primary;
  @Input() public size: NtumButtonSize = NtumButtonSize.Medium;
  @Input() public type: 'button' | 'submit' | 'reset' = 'button';
  @Input() public icon: LucideIconInput | null = null;
  @Input() public label = '';
  @Input() public ariaCurrent: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | null =
    null;
  @Input() public ariaPressed: boolean | null = null;
  @Input() public ariaHaspopup: 'dialog' | 'menu' | 'listbox' | 'tree' | 'grid' | null = null;
  @Input() public ariaExpanded: boolean | null = null;
  @Input() public ariaControls: string | null = null;
  @Input() public nativeRole: 'menuitem' | null = null;
  @Input() public tabIndex: number | null = null;
  @Input({ transform: booleanAttribute }) public fullWidth = false;
  @Input() public disabled = false;
  @Input() public loading = false;

  protected iconOnly = false;
  protected readonly loaderIcon = LucideLoaderCircle;
  protected readonly variants = NtumButtonVariant;
  protected readonly sizes = NtumButtonSize;

  @HostBinding('style.display')
  protected get hostDisplay(): string {
    return this.fullWidth ? 'block' : 'inline-block';
  }

  public ngAfterContentChecked(): void {
    const content = this.contentRef.nativeElement;
    const hasText = (content.textContent ?? '').trim().length > 0;
    this.iconOnly = !hasText && (!!this.icon || content.querySelector('svg, ntum-icon') !== null);
    if (this.iconOnly && !this.label.trim()) {
      throw new Error('ntum-button requires label when it contains only an icon');
    }
  }
}
