import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export interface NtumLanguageOption {
  code: string;
  label: string;
}

let nextLanguageId = 0;

/** Controlled native language selector with an explicit label. */
@Component({
  selector: 'ntum-language-switcher',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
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
  `,
})
export class NtumLanguageSwitcherComponent {
  @Input() public id = `ntum-language-${++nextLanguageId}`;
  @Input() public label = 'Language';
  @Input() public languages: readonly NtumLanguageOption[] = [];
  @Input() public value = '';
  @Output() public readonly valueChange = new EventEmitter<string>();

  protected select(event: Event): void {
    this.value = (event.target as HTMLSelectElement).value;
    this.valueChange.emit(this.value);
  }
}
