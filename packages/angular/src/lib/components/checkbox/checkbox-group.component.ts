import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChildren,
  ElementRef,
  forwardRef,
  inject,
  Input,
  QueryList,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  NTUM_CHECKBOX_GROUP_ACCESSOR,
  NtumCheckboxComponent,
  NtumCheckboxGroupAccessor,
} from './checkbox.component';

/** A projected multi-select group backed by an array-valued reactive form control. */
@Component({
  selector: 'ntum-checkbox-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NtumCheckboxGroupComponent),
      multi: true,
    },
    {
      provide: NTUM_CHECKBOX_GROUP_ACCESSOR,
      useExisting: forwardRef(() => NtumCheckboxGroupComponent),
    },
  ],
  template: `
    <fieldset #nativeFieldset [disabled]="disabled">
      @if (label) {
        <legend>{{ label }}</legend>
      }
      <ng-content />
    </fieldset>
  `,
  styles: `
    fieldset {
      display: grid;
      gap: var(--ntum-space-2);
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
      color: var(--ntum-foreground);
      font: inherit;
    }
    legend {
      margin-bottom: var(--ntum-space-2);
      font-weight: 600;
    }
  `,
})
export class NtumCheckboxGroupComponent implements ControlValueAccessor, NtumCheckboxGroupAccessor {
  @ViewChild('nativeFieldset') private nativeFieldset?: ElementRef<HTMLFieldSetElement>;
  @ContentChildren(NtumCheckboxComponent, { descendants: true })
  public set checkboxes(value: QueryList<NtumCheckboxComponent>) {
    this.children = value;
    this.refreshChildren();
  }
  @Input() public label = '';

  protected disabled = false;
  private readonly changeDetector = inject(ChangeDetectorRef);
  private children?: QueryList<NtumCheckboxComponent>;
  private values: unknown[] = [];
  private onChange: (value: unknown[]) => void = () => {};
  private onTouched: () => void = () => {};

  public writeValue(value: unknown): void {
    this.values = Array.isArray(value) ? [...value] : [];
    this.refreshChildren();
    this.changeDetector.markForCheck();
  }

  public registerOnChange(fn: (value: unknown[]) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (this.nativeFieldset) this.nativeFieldset.nativeElement.disabled = disabled;
    this.refreshChildren();
    this.changeDetector.markForCheck();
  }

  public isDisabled(): boolean {
    return this.disabled;
  }

  public isSelected(value: unknown): boolean {
    return this.values.includes(value);
  }

  public toggle(value: unknown): void {
    if (this.disabled) return;
    this.values = this.isSelected(value)
      ? this.values.filter((current) => current !== value)
      : [...this.values, value];
    this.onChange([...this.values]);
    this.refreshChildren();
    this.changeDetector.markForCheck();
  }

  public touch(): void {
    this.onTouched();
  }

  private refreshChildren(): void {
    this.children?.forEach((child) => child.refreshFromGroup());
  }
}
