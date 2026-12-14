import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/** Controlled page navigation for a collection of items. Pages are one-based. */
@Component({
  selector: 'ntum-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="ntum-pagination" [attr.aria-label]="label">
      <button
        type="button"
        [disabled]="disabled || currentPage <= 1"
        aria-label="Previous page"
        (click)="goTo(currentPage - 1)"
      >
        Previous
      </button>
      <span aria-live="polite">Page {{ currentPage }} of {{ pageCount }}</span>
      <button
        type="button"
        [disabled]="disabled || currentPage >= pageCount"
        aria-label="Next page"
        (click)="goTo(currentPage + 1)"
      >
        Next
      </button>
    </nav>
  `,
  styles: `
    .ntum-pagination {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ntum-space-3);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-pagination button {
      min-height: var(--ntum-control-height);
      padding: 0 var(--ntum-space-3);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      font: inherit;
      cursor: pointer;
    }
    .ntum-pagination button:hover:not(:disabled) {
      border-color: var(--ntum-primary);
    }
    .ntum-pagination button:focus-visible {
      outline: var(--ntum-focus-ring-width) solid var(--ntum-focus);
      outline-offset: 2px;
    }
    .ntum-pagination button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,
})
export class NtumPaginationComponent {
  @Input() public label = 'Pagination';
  @Input() public totalItems = 0;
  @Input() public pageSize = 10;
  @Input() public page = 1;
  @Input() public disabled = false;
  @Output() public readonly pageChange = new EventEmitter<number>();

  protected get pageCount(): number {
    return Math.max(1, Math.ceil(Math.max(0, this.totalItems) / Math.max(1, this.pageSize)));
  }
  protected get currentPage(): number {
    return Math.min(this.pageCount, Math.max(1, Math.trunc(this.page) || 1));
  }
  protected goTo(page: number): void {
    if (!this.disabled && page >= 1 && page <= this.pageCount && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
}
