import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Named empty-result region with an optional projected action. */
@Component({
  selector: 'ntum-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ntum-empty-state" [attr.aria-label]="title">
      <p class="ntum-empty-state-title">{{ title }}</p>
      @if (description) {
        <p class="ntum-empty-state-description">{{ description }}</p>
      }
      <ng-content />
    </section>
  `,
  styles: `
    .ntum-empty-state {
      display: grid;
      justify-items: center;
      gap: var(--ntum-space-3);
      padding: var(--ntum-space-6);
      border: 1px dashed var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
      text-align: center;
    }
    .ntum-empty-state-title {
      margin: 0;
      font-weight: 600;
    }
    .ntum-empty-state-description {
      margin: 0;
      color: var(--ntum-muted);
    }
  `,
})
export class NtumEmptyStateComponent {
  @Input({ required: true }) public title!: string;
  @Input() public description = '';
}
