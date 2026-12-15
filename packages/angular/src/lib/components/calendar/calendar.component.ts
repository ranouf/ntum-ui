import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';

interface CalendarDay {
  iso: string;
  day: number;
  inMonth: boolean;
  disabled: boolean;
  today: boolean;
}

/** Month calendar with native day buttons and keyboard date navigation. */
@Component({
  selector: 'ntum-calendar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-calendar" [attr.aria-label]="label">
      <div class="ntum-calendar-header">
        <button type="button" aria-label="Previous month" (click)="moveMonth(-1)">‹</button>
        <strong aria-live="polite">{{ monthLabel }}</strong>
        <button type="button" aria-label="Next month" (click)="moveMonth(1)">›</button>
      </div>
      <table>
        <thead>
          <tr>
            @for (weekday of weekdays; track weekday) {
              <th scope="col">{{ weekday }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (week of weeks; track $index) {
            <tr>
              @for (day of week; track day.iso) {
                <td>
                  <button
                    type="button"
                    [attr.data-date]="day.iso"
                    [attr.aria-label]="dateLabel(day.iso)"
                    [attr.aria-pressed]="day.iso === value"
                    [attr.aria-current]="day.today ? 'date' : null"
                    [disabled]="day.disabled"
                    [class.ntum-calendar-outside]="!day.inMonth"
                    [class.ntum-calendar-in-range]="
                      !!rangeStart && !!rangeEnd && day.iso > rangeStart && day.iso < rangeEnd
                    "
                    [class.ntum-calendar-range-end]="day.iso === rangeStart || day.iso === rangeEnd"
                    (click)="select(day.iso)"
                    (keydown)="onDayKeydown($event, day.iso)"
                  >
                    {{ day.day }}
                  </button>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .ntum-calendar {
      display: inline-grid;
      gap: var(--ntum-space-3);
      max-width: 100%;
      padding: var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
    }
    .ntum-calendar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ntum-space-2);
    }
    .ntum-calendar-header button,
    .ntum-calendar td button {
      display: grid;
      place-items: center;
      width: 2.25rem;
      height: 2.25rem;
      border: 0;
      border-radius: var(--ntum-radius-small);
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    .ntum-calendar table {
      border-collapse: collapse;
    }
    .ntum-calendar th {
      width: 2.25rem;
      color: var(--ntum-muted);
      font-size: var(--ntum-font-size-small);
      font-weight: 600;
    }
    .ntum-calendar td {
      padding: 0;
    }
    .ntum-calendar td button:hover:not(:disabled) {
      background: var(--ntum-surface);
    }
    .ntum-calendar td button[aria-pressed='true'] {
      background: var(--ntum-primary);
      color: var(--ntum-primary-foreground);
    }
    .ntum-calendar td button.ntum-calendar-in-range {
      border-radius: 0;
      background: color-mix(in srgb, var(--ntum-primary) 16%, var(--ntum-background));
    }
    .ntum-calendar td button.ntum-calendar-range-end {
      background: var(--ntum-primary);
      color: var(--ntum-primary-foreground);
    }
    .ntum-calendar-outside,
    .ntum-calendar td button:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .ntum-calendar button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
  `,
})
export class NtumCalendarComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  @Input({ required: true }) public label!: string;
  @Input() public locale = 'en-CA';
  @Input() public min = '';
  @Input() public max = '';
  @Input() public allowedDates: readonly string[] | null = null;
  @Input() public rangeStart = '';
  @Input() public rangeEnd = '';
  @Output() public readonly valueChange = new EventEmitter<string>();
  private selected = '';
  private viewed = new Date();
  private specifiedMonth = false;

  @Input()
  public set displayMonth(value: string) {
    if (/^\d{4}-\d{2}$/.test(value)) {
      const [year, month] = value.split('-').map(Number);
      this.viewed = new Date(year, month - 1, 1);
      this.specifiedMonth = true;
    }
  }

  @Input()
  public set value(value: string) {
    this.selected = value;
    if (!this.specifiedMonth && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [year, month] = value.split('-').map(Number);
      this.viewed = new Date(year, month - 1, 1);
    }
  }
  public get value(): string {
    return this.selected;
  }

  protected get monthLabel(): string {
    return new Intl.DateTimeFormat(this.locale, { month: 'long', year: 'numeric' }).format(
      this.viewed,
    );
  }
  protected get weekdays(): string[] {
    return Array.from({ length: 7 }, (_, index) =>
      new Intl.DateTimeFormat(this.locale, { weekday: 'short' }).format(
        new Date(2024, 0, index + 1),
      ),
    );
  }
  protected get weeks(): CalendarDay[][] {
    const year = this.viewed.getFullYear();
    const month = this.viewed.getMonth();
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(year, month, 1 - offset);
    const today = this.iso(new Date());
    return Array.from({ length: 6 }, (_, week) =>
      Array.from({ length: 7 }, (_, weekday) => {
        const date = new Date(
          start.getFullYear(),
          start.getMonth(),
          start.getDate() + week * 7 + weekday,
        );
        const iso = this.iso(date);
        const inMonth = date.getMonth() === month;
        return {
          iso,
          day: date.getDate(),
          inMonth,
          disabled:
            !inMonth ||
            (!!this.min && iso < this.min) ||
            (!!this.max && iso > this.max) ||
            (this.allowedDates !== null && !this.allowedDates.includes(iso)),
          today: iso === today,
        };
      }),
    );
  }

  protected dateLabel(iso: string): string {
    const [year, month, day] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat(this.locale, { dateStyle: 'full' }).format(
      new Date(year, month - 1, day),
    );
  }
  protected moveMonth(delta: number): void {
    this.viewed = new Date(this.viewed.getFullYear(), this.viewed.getMonth() + delta, 1);
  }
  protected select(iso: string): void {
    if (
      (this.min && iso < this.min) ||
      (this.max && iso > this.max) ||
      (this.allowedDates !== null && !this.allowedDates.includes(iso))
    )
      return;
    this.selected = iso;
    this.valueChange.emit(iso);
  }
  protected onDayKeydown(event: KeyboardEvent, iso: string): void {
    const shift =
      event.key === 'ArrowRight'
        ? 1
        : event.key === 'ArrowLeft'
          ? -1
          : event.key === 'ArrowDown'
            ? 7
            : event.key === 'ArrowUp'
              ? -7
              : 0;
    if (!shift) return;
    event.preventDefault();
    const [year, month, day] = iso.split('-').map(Number);
    const target = new Date(year, month - 1, day + shift);
    const targetIso = this.iso(target);
    if (
      (this.min && targetIso < this.min) ||
      (this.max && targetIso > this.max) ||
      (this.allowedDates !== null && !this.allowedDates.includes(targetIso))
    )
      return;
    if (target.getMonth() !== this.viewed.getMonth())
      this.viewed = new Date(target.getFullYear(), target.getMonth(), 1);
    setTimeout(() => {
      const buttons = this.host.nativeElement.querySelectorAll<HTMLButtonElement>('[data-date]');
      Array.from(buttons)
        .find((button) => button.dataset['date'] === targetIso && !button.disabled)
        ?.focus();
    });
  }
  private iso(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
