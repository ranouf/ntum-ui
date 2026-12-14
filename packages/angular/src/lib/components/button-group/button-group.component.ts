import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Groups related actions while leaving each projected button's native keyboard behavior intact. */
@Component({
  selector: 'ntum-button-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ntum-button-group"
      [class.ntum-button-group--vertical]="orientation === 'vertical'"
      role="group"
      [attr.aria-label]="label"
    >
      <ng-content />
    </div>
  `,
  styles: `
    .ntum-button-group {
      display: inline-flex;
      flex-wrap: wrap;
      gap: var(--ntum-space-2);
    }
    .ntum-button-group--vertical {
      flex-direction: column;
      align-items: stretch;
    }
  `,
})
export class NtumButtonGroupComponent {
  @Input({ required: true }) public label!: string;
  @Input() public orientation: 'horizontal' | 'vertical' = 'horizontal';
}
