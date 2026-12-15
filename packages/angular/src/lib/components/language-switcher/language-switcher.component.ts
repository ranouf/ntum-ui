import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';

export type NtumLanguageSwitcherVariant = 'select' | 'pill' | 'inline';

export interface NtumLanguageOption {
  code: string;
  label: string;
}

let nextLanguageId = 0;

/** Controlled native language selector with an explicit label. */
@Component({
  selector: 'ntum-language-switcher',
  standalone: true,
  imports: [NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant === 'select') {
      <div class="ntum-language-switcher">
        <label [for]="id">{{ label }}</label>
        <select [id]="id" [value]="value" (change)="select($event)">
          @for (language of languages; track language.code) {
            <option [value]="language.code" [selected]="language.code === value">
              {{ language.label }}
            </option>
          }
        </select>
      </div>
    } @else {
      <div
        class="ntum-language-options"
        [class.ntum-language-options--inline]="variant === 'inline'"
        role="group"
        [attr.aria-label]="label"
      >
        @for (language of displayLanguages; track language.code) {
          <ntum-button
            [variant]="language.code === value ? variants.Primary : variants.Ghost"
            [size]="smallSize"
            [ariaPressed]="language.code === value"
            [label]="language.label"
            (click)="choose(language.code)"
          >
            {{ language.code.toLocaleUpperCase() }}
          </ntum-button>
        }
      </div>
    }
  `,
  styles: `
    .ntum-language-switcher {
      display: inline-grid;
      gap: var(--ntum-space-1);
      color: var(--ntum-foreground);
    }
    .ntum-language-switcher label {
      font-size: var(--ntum-font-size-small);
      font-weight: 600;
    }
    .ntum-language-switcher select {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-language-switcher select:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-language-options {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-1);
      padding: var(--ntum-space-1);
      border-radius: 999px;
      background: var(--ntum-surface);
    }
    .ntum-language-options--inline {
      gap: var(--ntum-space-2);
      padding: 0;
      background: transparent;
    }
  `,
})
export class NtumLanguageSwitcherComponent {
  protected readonly variants = NtumButtonVariant;
  protected readonly smallSize = NtumButtonSize.Small;
  @Input() public id = `ntum-language-${++nextLanguageId}`;
  @Input() public label = 'Language';
  @Input() public languages: readonly NtumLanguageOption[] = [];
  @Input() public variant: NtumLanguageSwitcherVariant = 'select';
  @Input() public value = '';
  @Output() public readonly valueChange = new EventEmitter<string>();

  protected select(event: Event): void {
    this.choose((event.target as HTMLSelectElement).value);
  }

  protected get displayLanguages(): readonly NtumLanguageOption[] {
    return this.variant === 'inline' ? [...this.languages].reverse() : this.languages;
  }

  protected choose(value: string): void {
    this.value = value;
    this.valueChange.emit(this.value);
  }
}
