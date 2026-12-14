import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A labelled read-only value using definition-list semantics. */
@Component({
  selector: 'ntum-field-value',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<dl class="ntum-field-value">
    <dt>{{ label }}</dt>
    <dd>{{ value ?? emptyText }}</dd>
  </dl>`,
  styles: `
    .ntum-field-value {
      margin: 0;
    }
    .ntum-field-value dt {
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-field-value dd {
      margin: var(--ntum-space-1) 0 0;
      color: var(--ntum-foreground);
      font: inherit;
    }
  `,
})
export class NtumFieldValueComponent {
  @Input({ required: true }) public label!: string;
  @Input() public value: string | number | null = null;
  @Input() public emptyText = '—';
}
