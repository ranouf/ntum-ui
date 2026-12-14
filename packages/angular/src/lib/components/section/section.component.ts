import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

let nextSectionId = 0;

/** A named content section with a real heading and projected body. */
@Component({
  selector: 'ntum-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ntum-section" [attr.aria-labelledby]="headingId">
      @if (level === 2) {
        <h2 [id]="headingId">{{ title }}</h2>
      } @else {
        <h3 [id]="headingId">{{ title }}</h3>
      }
      <div class="ntum-section-content"><ng-content /></div>
    </section>
  `,
  styles: `
    .ntum-section {
      display: grid;
      gap: var(--ntum-space-4);
      padding: var(--ntum-space-5);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius-large);
      background: var(--ntum-background);
      color: var(--ntum-foreground);
    }
    .ntum-section h2,
    .ntum-section h3 {
      margin: 0;
      line-height: 1.25;
    }
    .ntum-section h2 {
      font-size: 1.5rem;
    }
    .ntum-section h3 {
      font-size: 1.25rem;
    }
    .ntum-section-content {
      min-width: 0;
      line-height: 1.5;
    }
  `,
})
export class NtumSectionComponent {
  @Input({ required: true }) public title!: string;
  @Input() public id = `ntum-section-${++nextSectionId}`;
  @Input() public level: 2 | 3 = 2;
  protected get headingId(): string {
    return `${this.id}-heading`;
  }
}
