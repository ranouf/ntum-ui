import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A themed surface for related content. Supply semantic headings in projected content. */
@Component({
  selector: 'ntum-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ntum-card" [class.ntum-card--raised]="variant === 'raised'">
      <ng-content />
    </div>
  `,
  styles: `
    .ntum-card {
      padding: var(--ntum-space-5);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
    }
    .ntum-card--raised {
      box-shadow: var(--ntum-shadow);
    }
  `,
})
export class NtumCardComponent {
  @Input() public variant: 'outline' | 'raised' = 'outline';
}
