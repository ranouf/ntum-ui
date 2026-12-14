import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';

export type NtumPaginationVariant = 'flow' | 'fix';

/** Controlled, one-based pagination for a collection of results. */
@Component({
  selector: 'ntum-pagination',
  standalone: true,
  imports: [NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-pagination-shell" [class.ntum-pagination-shell--fix]="variant === 'fix'">
      <nav
        class="ntum-pagination"
        [attr.aria-label]="label"
        [attr.tabindex]="pageCount > 1 && !disabled ? 0 : null"
        (keydown)="onNavKeydown($event)"
      >
        <div class="ntum-pagination-summary">
          @if (pageSizeOptions.length) {
            <label class="ntum-pagination-size">
              <span>Per page</span>
              <select [value]="pageSize" [disabled]="disabled" (change)="changePageSize($event)">
                @for (option of pageSizeOptions; track option) {
                  <option [value]="option">{{ option }}</option>
                }
              </select>
            </label>
          }
          <span class="ntum-pagination-total">Total: {{ totalItems }}</span>
        </div>
        <div class="ntum-pagination-controls">
          <ntum-button
            [variant]="buttonVariants.Outline"
            [size]="buttonSizes.Small"
            [disabled]="disabled || resolvedPage <= 1"
            (click)="goTo(resolvedPage - 1)"
            >Previous</ntum-button
          >
          <div class="ntum-pagination-pages" aria-live="polite">
            @for (number of pageNumbers; track $index) {
              @if (number === null) {
                <span class="ntum-pagination-ellipsis" aria-hidden="true">…</span>
              } @else {
                <ntum-button
                  [variant]="
                    number === resolvedPage ? buttonVariants.Primary : buttonVariants.Outline
                  "
                  [size]="buttonSizes.Small"
                  [label]="'Page ' + number"
                  [disabled]="disabled"
                  [ariaCurrent]="number === resolvedPage ? 'page' : null"
                  (click)="goTo(number)"
                  >{{ number }}</ntum-button
                >
              }
            }
          </div>
          <ntum-button
            [variant]="buttonVariants.Outline"
            [size]="buttonSizes.Small"
            [disabled]="disabled || resolvedPage >= pageCount"
            (click)="goTo(resolvedPage + 1)"
            >Next</ntum-button
          >
        </div>
      </nav>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .ntum-pagination-shell--fix {
      min-height: 4.5rem;
    }
    .ntum-pagination-shell--fix .ntum-pagination {
      position: fixed;
      inset: auto 0 0;
      z-index: 40;
      border-top: 1px solid var(--ntum-border);
      background: var(--ntum-surface);
      box-shadow: 0 -8px 24px rgb(0 0 0 / 8%);
    }
    .ntum-pagination {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--ntum-space-3);
      padding: var(--ntum-space-3);
      color: var(--ntum-foreground);
    }
    .ntum-pagination:focus-visible,
    .ntum-pagination-size select:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-pagination-summary,
    .ntum-pagination-controls,
    .ntum-pagination-pages,
    .ntum-pagination-size {
      display: flex;
      align-items: center;
      gap: var(--ntum-space-2);
    }
    .ntum-pagination-controls {
      flex-wrap: wrap;
    }
    .ntum-pagination-total {
      white-space: nowrap;
    }
    .ntum-pagination-size select {
      min-height: var(--ntum-control-height-small);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-pagination-pages {
      max-width: 100%;
      overflow-x: auto;
    }
    .ntum-pagination-ellipsis {
      min-width: 1.5rem;
      text-align: center;
    }
    @media (max-width: 40rem) {
      .ntum-pagination-summary,
      .ntum-pagination-controls {
        width: 100%;
      }
      .ntum-pagination-controls {
        justify-content: space-between;
      }
    }
  `,
})
export class NtumPaginationComponent {
  @Input() public label = 'Pagination';
  @Input() public totalItems = 0;
  @Input() public pageSize = 10;
  @Input() public page = 1;
  @Input() public currentPage: number | null = null;
  @Input() public totalPages: number | null = null;
  @Input() public pageSizeOptions: number[] = [];
  @Input() public variant: NtumPaginationVariant = 'flow';
  @Input() public disabled = false;
  @Output() public readonly pageChange = new EventEmitter<number>();
  @Output() public readonly pageSizeChange = new EventEmitter<number>();

  protected readonly buttonVariants = NtumButtonVariant;
  protected readonly buttonSizes = NtumButtonSize;

  protected get pageCount(): number {
    if (this.totalPages !== null) return Math.max(1, Math.trunc(this.totalPages) || 1);
    return Math.max(1, Math.ceil(Math.max(0, this.totalItems) / Math.max(1, this.pageSize)));
  }

  protected get resolvedPage(): number {
    return Math.min(this.pageCount, Math.max(1, Math.trunc(this.currentPage ?? this.page) || 1));
  }

  protected get pageNumbers(): (number | null)[] {
    if (this.pageCount <= 7) return Array.from({ length: this.pageCount }, (_, index) => index + 1);
    const pages = [
      ...new Set([
        1,
        2,
        this.resolvedPage - 1,
        this.resolvedPage,
        this.resolvedPage + 1,
        this.pageCount - 1,
        this.pageCount,
      ]),
    ]
      .filter((page) => page >= 1 && page <= this.pageCount)
      .sort((left, right) => left - right);
    return pages.flatMap((page, index) =>
      index && page - pages[index - 1] > 1 ? [null, page] : [page],
    );
  }

  protected goTo(page: number): void {
    if (!this.disabled && page >= 1 && page <= this.pageCount && page !== this.resolvedPage) {
      this.pageChange.emit(page);
    }
  }

  protected changePageSize(event: Event): void {
    const next = Number((event.target as HTMLSelectElement).value);
    if (!this.disabled && Number.isFinite(next) && next > 0 && next !== this.pageSize) {
      this.pageSizeChange.emit(next);
    }
  }

  protected onNavKeydown(event: KeyboardEvent): void {
    if (this.disabled || event.target !== event.currentTarget) return;
    const next =
      event.key === 'ArrowLeft'
        ? this.resolvedPage - 1
        : event.key === 'ArrowRight'
          ? this.resolvedPage + 1
          : event.key === 'Home'
            ? 1
            : event.key === 'End'
              ? this.pageCount
              : null;
    if (next !== null) {
      event.preventDefault();
      this.goTo(next);
    }
  }
}
