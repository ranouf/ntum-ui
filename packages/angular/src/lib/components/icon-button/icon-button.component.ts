import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A compact native button for an icon supplied by the application. */
@Component({
  selector: 'ntum-icon-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="ntum-icon-button"
      [class.ntum-icon-button--primary]="variant === 'primary'"
      [class.ntum-icon-button--secondary]="variant === 'secondary'"
      [class.ntum-icon-button--small]="size === 'small'"
      [class.ntum-icon-button--large]="size === 'large'"
      [attr.aria-label]="label"
      [attr.aria-busy]="loading"
      [disabled]="disabled || loading"
    >
      <ng-content />
    </button>
  `,
  styles: `
    .ntum-icon-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--ntum-control-height);
      height: var(--ntum-control-height);
      padding: 0;
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: transparent;
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-icon-button:hover:not(:disabled) {
      background: var(--ntum-surface);
    }
    .ntum-icon-button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-icon-button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .ntum-icon-button--primary {
      border-color: transparent;
      background: var(--ntum-primary);
      color: var(--ntum-primary-foreground);
    }
    .ntum-icon-button--secondary {
      border-color: transparent;
      background: var(--ntum-secondary);
      color: var(--ntum-secondary-foreground);
    }
    .ntum-icon-button--primary:hover:not(:disabled),
    .ntum-icon-button--secondary:hover:not(:disabled) {
      opacity: 0.88;
    }
    .ntum-icon-button--small {
      width: var(--ntum-control-height-small);
      height: var(--ntum-control-height-small);
    }
    .ntum-icon-button--large {
      width: var(--ntum-control-height-large);
      height: var(--ntum-control-height-large);
    }
  `,
})
export class NtumIconButtonComponent {
  /** Accessible action name. Required because the visual content may contain only an icon. */
  @Input({ required: true }) public label!: string;
  @Input() public variant: 'outline' | 'primary' | 'secondary' = 'outline';
  @Input() public size: 'small' | 'medium' | 'large' = 'medium';
  @Input() public disabled = false;
  @Input() public loading = false;
}
