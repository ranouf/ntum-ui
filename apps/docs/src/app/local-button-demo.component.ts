import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NtumButtonSize, NtumButtonVariant } from 'ntum-ui';

/** A consumer-local copy of Button with the same public selector and inputs. */
@Component({
  selector: 'ntum-button',
  standalone: true,
  host: { 'data-local-demo': 'true' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="ntum-button select-none"
      [class.ntum-button--secondary]="variant === variants.Secondary"
      [class.ntum-button--outline]="variant === variants.Outline"
      [class.ntum-button--small]="size === sizes.Small"
      [class.ntum-button--large]="size === sizes.Large"
      [disabled]="disabled || loading"
      [attr.aria-busy]="loading"
    >
      <ng-content />
    </button>
  `,
  styles: `
    .ntum-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-4);
      border: 2px dashed var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-secondary);
      color: var(--ntum-secondary-foreground);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      transition: background-color var(--ntum-transition);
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
      background: var(--ntum-primary);
      color: var(--ntum-primary-foreground);
    }
    .ntum-button--outline {
      background: transparent;
      color: var(--ntum-foreground);
    }
    .ntum-button--small {
      min-height: var(--ntum-control-height-small);
      padding: 0 var(--ntum-space-3);
    }
    .ntum-button--large {
      min-height: var(--ntum-control-height-large);
      padding: 0 var(--ntum-space-5);
    }
  `,
})
export class LocalButtonDemoComponent {
  @Input() public variant: NtumButtonVariant = NtumButtonVariant.Primary;
  @Input() public size: NtumButtonSize = NtumButtonSize.Medium;
  @Input() public disabled = false;
  @Input() public loading = false;

  protected readonly variants = NtumButtonVariant;
  protected readonly sizes = NtumButtonSize;
}
