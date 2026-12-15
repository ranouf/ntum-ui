import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideMoonStar, LucideSun } from '@lucide/angular';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';
import { NtumIconComponent } from '../icon/icon.component';

export type NtumThemeToggleVariant = 'button' | 'switch';

/** Controlled light/dark theme switch. */
@Component({
  selector: 'ntum-theme-toggle',
  standalone: true,
  imports: [NtumButtonComponent, NtumIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant === 'switch') {
      <button
        type="button"
        class="ntum-theme-switch"
        [attr.aria-label]="actionLabel"
        [attr.aria-pressed]="theme === 'dark'"
        (click)="toggle()"
      >
        <span class="ntum-theme-track" [class.ntum-theme-track--dark]="theme === 'dark'">
          <span class="ntum-theme-thumb">
            <ntum-icon [icon]="theme === 'dark' ? moonIcon : sunIcon" />
          </span>
        </span>
      </button>
    } @else {
      <ntum-button
        [variant]="buttonVariant"
        [icon]="theme === 'dark' ? sunIcon : moonIcon"
        [label]="actionLabel"
        [ariaPressed]="theme === 'dark'"
        (click)="toggle()"
      >
        {{ theme === 'dark' ? 'Dark' : 'Light' }}
      </ntum-button>
    }
  `,
  styles: `
    .ntum-theme-switch {
      display: inline-grid;
      place-items: center;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: transparent;
      cursor: pointer;
    }
    .ntum-theme-switch:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 3px;
    }
    .ntum-theme-track {
      display: inline-flex;
      align-items: center;
      box-sizing: border-box;
      width: 4rem;
      height: 2.25rem;
      padding: 3px;
      border: 1px solid var(--ntum-primary);
      border-radius: 999px;
      background: var(--ntum-primary);
    }
    .ntum-theme-thumb {
      display: inline-grid;
      place-items: center;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 999px;
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      box-shadow: var(--ntum-shadow);
      transition: transform var(--ntum-transition);
    }
    .ntum-theme-track--dark .ntum-theme-thumb {
      transform: translateX(30px);
    }
  `,
})
export class NtumThemeToggleComponent {
  protected readonly sunIcon = LucideSun;
  protected readonly moonIcon = LucideMoonStar;
  @Input() public theme: 'light' | 'dark' = 'light';
  @Input() public variant: NtumThemeToggleVariant = 'button';
  @Input() public buttonVariant: NtumButtonVariant = NtumButtonVariant.Outline;
  @Output() public readonly themeChange = new EventEmitter<'light' | 'dark'>();

  protected get actionLabel(): string {
    return this.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  }

  protected toggle(): void {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    this.themeChange.emit(this.theme);
  }
}
