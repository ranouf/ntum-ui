import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type NtumFieldValueVariant = 'default' | 'emphasis' | 'phone' | 'email' | 'date';

/** A read-only value, optionally paired with a label using definition-list semantics. */
@Component({
  selector: 'ntum-field-value',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (label) {
      <dl class="ntum-field-value" [attr.data-variant]="variant">
        <dt>{{ label }}</dt>
        @if (emailHref) {
          <dd>
            <a [href]="emailHref">{{ displayValue }}</a>
          </dd>
        } @else {
          <dd [textContent]="displayValue"></dd>
        }
      </dl>
    } @else {
      <span class="ntum-field-value ntum-field-value--standalone" [attr.data-variant]="variant">
        @if (emailHref) {
          <a [href]="emailHref">{{ displayValue }}</a>
        } @else {
          {{ displayValue }}
        }
      </span>
    }
  `,
  styles: `
    .ntum-field-value {
      margin: 0;
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-field-value dt {
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-field-value dd {
      margin: var(--ntum-space-1) 0 0;
    }
    .ntum-field-value[data-variant='emphasis'],
    .ntum-field-value[data-variant='phone'],
    .ntum-field-value[data-variant='email'],
    .ntum-field-value[data-variant='date'] {
      font-weight: 600;
    }
    .ntum-field-value a {
      color: inherit;
      text-decoration: none;
    }
    .ntum-field-value a:hover {
      text-decoration: underline;
    }
    .ntum-field-value a:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumFieldValueComponent {
  @Input() public label = '';
  @Input() public value: string | number | Date | null = null;
  @Input() public variant: NtumFieldValueVariant = 'default';
  @Input() public emptyText = '—';
  @Input() public locale: string | null = null;
  @Input() public timeZone: string | null = null;

  public get displayValue(): string {
    if (this.value === null || this.value === '') return this.emptyText;
    if (this.variant === 'phone') return this.formatPhone(String(this.value));
    if (this.variant === 'date') return this.formatDate(this.value);
    return String(this.value);
  }

  public get emailHref(): string | null {
    return this.variant === 'email' && this.value !== null && this.value !== ''
      ? `mailto:${this.value}`
      : null;
  }

  private formatPhone(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    if (!digits) return this.emptyText;
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  private formatDate(value: string | number | Date): string {
    const date =
      typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(`${value}T00:00:00Z`)
        : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat(this.locale ?? undefined, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone:
        this.timeZone ??
        (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? 'UTC' : undefined),
    }).format(date);
  }
}
