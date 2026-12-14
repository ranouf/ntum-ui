import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/** Controlled light/dark theme switch. */
@Component({
  selector: 'ntum-theme-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="ntum-theme-toggle"
      [attr.aria-label]="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
      [attr.aria-pressed]="theme === 'dark'"
      (click)="toggle()"
    >
      <span aria-hidden="true">{{ theme === 'dark' ? '☀' : '☾' }}</span>
      <span>{{ theme === 'dark' ? 'Dark' : 'Light' }}</span>
    </button>
  `,
  styles: `
    .ntum-theme-toggle {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-2);
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-theme-toggle:hover {
      background: var(--ntum-surface);
    }
    .ntum-theme-toggle:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumThemeToggleComponent {
  @Input() public theme: 'light' | 'dark' = 'light';
  @Output() public readonly themeChange = new EventEmitter<'light' | 'dark'>();

  protected toggle(): void {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    this.themeChange.emit(this.theme);
  }
}
