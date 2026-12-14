import { booleanAttribute, ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A label and optional hint around a projected native or custom form control. */
@Component({
  selector: 'ntum-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-field">
      <label [for]="forId"
        >{{ label }}
        @if (required) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <ng-content />
      @if (hint) {
        <p [id]="hintId" class="ntum-field-hint">{{ hint }}</p>
      }
    </div>
  `,
  styles: `
    .ntum-field {
      display: grid;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-field label {
      font-weight: 600;
    }
    .ntum-field-hint {
      margin: 0;
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumFieldComponent {
  @Input({ required: true }) public label!: string;
  @Input({ required: true }) public forId!: string;
  @Input() public hint: string | null = null;
  @Input({ transform: booleanAttribute }) public required = false;

  public get hintId(): string {
    return `${this.forId}-hint`;
  }
}
