import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export interface NtumDateRangeValue {
  start: string;
  end: string;
}

let nextRangeId = 0;

/** Date interval selector with native fields and common quick ranges. */
@Component({
  selector: 'ntum-date-range',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset class="ntum-date-range">
      <legend>{{ label }}</legend>
      <div class="ntum-date-range-fields">
        <label [for]="startId"
          >Start
          <input
            [id]="startId"
            type="date"
            [value]="value.start"
            [attr.aria-invalid]="invalid"
            (change)="updateStart($event)"
        /></label>
        <label [for]="endId"
          >End
          <input
            [id]="endId"
            type="date"
            [value]="value.end"
            [attr.aria-invalid]="invalid"
            (change)="updateEnd($event)"
        /></label>
      </div>
      <div class="ntum-date-range-presets">
        <button type="button" (click)="applyPreset(0)">Today</button>
        <button type="button" (click)="applyPreset(6)">Last 7 days</button>
      </div>
      @if (invalid) {
        <p class="ntum-date-range-error" role="alert">End date must be on or after start date.</p>
      }
    </fieldset>
  `,
  styles: `
    .ntum-date-range {
      display: grid;
      gap: var(--ntum-space-3);
      max-width: 100%;
      margin: 0;
      padding: var(--ntum-space-4);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      color: var(--ntum-foreground);
    }
    .ntum-date-range legend {
      padding: 0 var(--ntum-space-1);
      font-weight: 600;
    }
    .ntum-date-range-fields {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ntum-space-3);
    }
    .ntum-date-range-fields label {
      display: grid;
      gap: var(--ntum-space-1);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-date-range-fields input {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-2);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-small);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-date-range-fields input[aria-invalid='true'] {
      border-color: var(--ntum-danger);
    }
    .ntum-date-range-presets {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ntum-space-2);
    }
    .ntum-date-range-presets button {
      min-height: 2rem;
      padding: 0 var(--ntum-space-2);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-small);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-date-range-error {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
    .ntum-date-range button:focus-visible,
    .ntum-date-range input:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumDateRangeComponent {
  @Input({ required: true }) public label!: string;
  @Input() public id = `ntum-date-range-${++nextRangeId}`;
  @Input() public value: NtumDateRangeValue = { start: '', end: '' };
  @Output() public readonly valueChange = new EventEmitter<NtumDateRangeValue>();

  protected get startId(): string {
    return `${this.id}-start`;
  }
  protected get endId(): string {
    return `${this.id}-end`;
  }
  protected get invalid(): boolean {
    return !!this.value.start && !!this.value.end && this.value.end < this.value.start;
  }
  protected updateStart(event: Event): void {
    this.update({ start: (event.target as HTMLInputElement).value, end: this.value.end });
  }
  protected updateEnd(event: Event): void {
    this.update({ start: this.value.start, end: (event.target as HTMLInputElement).value });
  }
  protected applyPreset(daysBack: number): void {
    const end = new Date();
    const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - daysBack);
    this.update({ start: this.iso(start), end: this.iso(end) });
  }
  private update(value: NtumDateRangeValue): void {
    this.value = value;
    this.valueChange.emit(value);
  }
  private iso(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
