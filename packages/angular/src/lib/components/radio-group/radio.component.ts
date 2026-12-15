import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  InjectionToken,
  Input,
  ViewChild,
} from '@angular/core';

export interface NtumRadioGroupAccessor {
  readonly name: string;
  isDisabled(): boolean;
  isSelected(value: unknown): boolean;
  select(value: unknown): void;
  touch(): void;
}

export const NTUM_RADIO_GROUP_ACCESSOR = new InjectionToken<NtumRadioGroupAccessor>(
  'NTUM_RADIO_GROUP_ACCESSOR',
);

let nextRadioId = 0;

/** A projected native radio choice inside ntum-radio-group. */
@Component({
  selector: 'ntum-radio',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ntum-radio-choice" [class.ntum-radio-choice--icon-only]="iconOnly">
      <input
        #nativeRadio
        type="radio"
        [id]="id"
        [name]="radioGroup?.name ?? ''"
        [checked]="radioGroup?.isSelected(value) ?? false"
        [disabled]="disabled || (radioGroup?.isDisabled() ?? false)"
        [attr.aria-label]="iconOnly ? label : null"
        (change)="handleChange($event)"
        (blur)="radioGroup?.touch()"
      />
      @if (!iconOnly) {
        <span
          ><ng-content>{{ label }}</ng-content></span
        >
      }
    </label>
  `,
  styles: `
    .ntum-radio-choice {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-2);
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-radio-choice--icon-only {
      justify-content: center;
      min-width: 2.5rem;
      min-height: 2.5rem;
    }
    .ntum-radio-choice input {
      width: 1.125rem;
      height: 1.125rem;
      margin: 0;
      accent-color: var(--ntum-primary);
      cursor: pointer;
    }
    .ntum-radio-choice input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-radio-choice:has(input:disabled) {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,
})
export class NtumRadioComponent {
  @ViewChild('nativeRadio') private nativeRadio?: ElementRef<HTMLInputElement>;
  @Input() public id = `ntum-radio-${++nextRadioId}`;
  @Input() public value: unknown = null;
  @Input() public label = '';
  @Input() public iconOnly = false;
  @Input() public disabled = false;

  protected readonly radioGroup = inject(NTUM_RADIO_GROUP_ACCESSOR, { optional: true });
  private readonly changeDetector = inject(ChangeDetectorRef);

  public refreshFromGroup(): void {
    if (!this.nativeRadio || !this.radioGroup) return;
    this.nativeRadio.nativeElement.checked = this.radioGroup.isSelected(this.value);
    this.nativeRadio.nativeElement.disabled = this.disabled || this.radioGroup.isDisabled();
    this.changeDetector.markForCheck();
  }

  protected handleChange(event: Event): void {
    if ((event.target as HTMLInputElement).checked) {
      this.radioGroup?.select(this.value);
      this.radioGroup?.touch();
    }
  }
}
