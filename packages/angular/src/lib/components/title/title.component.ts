import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Renders a real heading at the requested document level. */
@Component({
  selector: 'ntum-title',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (level) {
      @case (1) {
        <h1 class="ntum-title">{{ text }}</h1>
      }
      @case (2) {
        <h2 class="ntum-title">{{ text }}</h2>
      }
      @case (3) {
        <h3 class="ntum-title">{{ text }}</h3>
      }
      @case (4) {
        <h4 class="ntum-title">{{ text }}</h4>
      }
      @case (5) {
        <h5 class="ntum-title">{{ text }}</h5>
      }
      @default {
        <h6 class="ntum-title">{{ text }}</h6>
      }
    }
  `,
  styles: `
    .ntum-title {
      margin: 0;
      color: var(--ntum-foreground);
      font: inherit;
      font-weight: 700;
      line-height: 1.2;
    }
    h1.ntum-title {
      font-size: clamp(2rem, 4vw, 3rem);
    }
    h2.ntum-title {
      font-size: 1.75rem;
    }
    h3.ntum-title {
      font-size: 1.5rem;
    }
    h4.ntum-title {
      font-size: 1.25rem;
    }
    h5.ntum-title {
      font-size: 1.125rem;
    }
    h6.ntum-title {
      font-size: 1rem;
    }
  `,
})
export class NtumTitleComponent {
  @Input({ required: true }) public text!: string;
  @Input() public level: 1 | 2 | 3 | 4 | 5 | 6 = 2;
}
