import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type NtumTitleVariant =
  'header' | 'page' | 'section' | 'modal' | 'card' | 'item' | 'form-section';

/** Renders a real heading at the requested document level. */
@Component({
  selector: 'ntum-title',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content>{{ text }}<ng-content /></ng-template>
    @switch (level) {
      @case (1) {
        <h1 class="ntum-title" [attr.data-variant]="variant">
          <ng-container [ngTemplateOutlet]="content" />
        </h1>
      }
      @case (2) {
        <h2 class="ntum-title" [attr.data-variant]="variant">
          <ng-container [ngTemplateOutlet]="content" />
        </h2>
      }
      @case (3) {
        <h3 class="ntum-title" [attr.data-variant]="variant">
          <ng-container [ngTemplateOutlet]="content" />
        </h3>
      }
      @case (4) {
        <h4 class="ntum-title" [attr.data-variant]="variant">
          <ng-container [ngTemplateOutlet]="content" />
        </h4>
      }
      @case (5) {
        <h5 class="ntum-title" [attr.data-variant]="variant">
          <ng-container [ngTemplateOutlet]="content" />
        </h5>
      }
      @default {
        <h6 class="ntum-title" [attr.data-variant]="variant">
          <ng-container [ngTemplateOutlet]="content" />
        </h6>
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
    .ntum-title[data-variant='header'] {
      font-size: 1.5rem;
      font-weight: 600;
      line-height: 1.3;
    }
    .ntum-title[data-variant='page'] {
      color: var(--ntum-primary);
      font-size: 1.05rem;
      font-weight: 700;
    }
    .ntum-title[data-variant='section'],
    .ntum-title[data-variant='modal'] {
      font-size: 1.125rem;
      font-weight: 600;
      line-height: 1.4;
    }
    .ntum-title[data-variant='card'] {
      font-size: 1.25rem;
      font-weight: 700;
      line-height: 1.4;
    }
    .ntum-title[data-variant='item'] {
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.4;
    }
    .ntum-title[data-variant='form-section'] {
      color: var(--ntum-muted);
      font-size: 1rem;
      font-weight: 600;
      text-transform: uppercase;
    }
  `,
})
export class NtumTitleComponent {
  @Input() public text = '';
  @Input() public level: 1 | 2 | 3 | 4 | 5 | 6 = 2;
  @Input() public variant: NtumTitleVariant | null = null;
}
