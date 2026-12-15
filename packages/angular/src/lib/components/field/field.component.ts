import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ElementRef,
  Input,
} from '@angular/core';
import { AbstractControl, NgControl, Validators } from '@angular/forms';
import { LucideDynamicIcon, LucideIconInput } from '@lucide/angular';

export type NtumFieldVariant = 'default' | 'setting';

let nextFieldId = 0;

/** A labelled wrapper for a projected form control, with optional setting-row layout. */
@Component({
  selector: 'ntum-field',
  standalone: true,
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-field" [attr.data-variant]="variant">
      <div class="ntum-field-heading">
        @if (icon) {
          <svg class="ntum-field-icon" [lucideIcon]="icon" aria-hidden="true"></svg>
        }
        <div class="ntum-field-copy">
          <label [for]="labelFor"
            >{{ label }}
            @if (isRequired) {
              <span aria-hidden="true">*</span>
            }
          </label>
          @if (description) {
            <p class="ntum-field-description">{{ description }}</p>
          }
        </div>
        @if (variant === 'default') {
          <div class="ntum-field-label-action"><ng-content select="[ntumFieldLabelAction]" /></div>
        }
      </div>
      <div class="ntum-field-control"><ng-content /></div>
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
    .ntum-field-heading {
      display: flex;
      align-items: center;
      gap: var(--ntum-space-2);
      min-width: 0;
    }
    .ntum-field-copy {
      min-width: 0;
    }
    .ntum-field-heading label {
      font-weight: 600;
    }
    .ntum-field-label-action {
      margin-inline-start: auto;
    }
    .ntum-field-icon {
      width: 1.25rem;
      height: 1.25rem;
      flex: none;
      color: var(--ntum-primary);
    }
    .ntum-field-description,
    .ntum-field-hint {
      margin: 0;
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-field[data-variant='setting'] {
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: var(--ntum-space-3);
      padding-block: var(--ntum-space-3);
      border-bottom: 1px solid var(--ntum-border);
    }
    .ntum-field[data-variant='setting'] .ntum-field-control {
      justify-self: end;
    }
    .ntum-field[data-variant='setting'] .ntum-field-hint {
      grid-column: 1 / -1;
    }
  `,
})
export class NtumFieldComponent {
  private readonly fallbackId = `ntum-field-${++nextFieldId}`;
  @ContentChild(NgControl) private projectedControl?: NgControl;
  @ContentChild(NgControl, { read: ElementRef }) private projectedElement?: ElementRef<HTMLElement>;

  @Input({ required: true }) public label!: string;
  @Input() public forId: string | null = null;
  @Input() public hint: string | null = null;
  @Input() public description: string | null = null;
  @Input() public icon: LucideIconInput | null = null;
  @Input() public control: AbstractControl | null = null;
  @Input() public variant: NtumFieldVariant = 'default';
  @Input({ transform: booleanAttribute }) public required = false;

  public get labelFor(): string | null {
    if (this.forId) return this.forId;
    const accessor = this.projectedControl?.valueAccessor;
    if (accessor && 'id' in accessor && typeof accessor.id === 'string' && accessor.id) {
      return accessor.id;
    }
    const host = this.projectedElement?.nativeElement;
    return (
      host?.id ||
      host?.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        'input[id], select[id], textarea[id]',
      )?.id ||
      null
    );
  }

  public get isRequired(): boolean {
    if (this.required) return true;
    const control = this.control ?? this.projectedControl?.control;
    return (
      !!control?.hasValidator(Validators.required) ||
      !!control?.hasValidator(Validators.requiredTrue)
    );
  }

  public get hintId(): string {
    return `${this.labelFor ?? this.fallbackId}-hint`;
  }
}
