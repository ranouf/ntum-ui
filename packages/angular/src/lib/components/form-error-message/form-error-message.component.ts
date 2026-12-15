import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

let nextErrorMessageId = 0;

/** A visible validation message that can be referenced by aria-describedby. */
@Component({
  selector: 'ntum-form-error-message',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p [id]="messageId" role="alert">
    <ng-content>{{ message }}</ng-content>
  </p>`,
  styles: `
    :host {
      display: block;
    }
    p {
      margin: 0;
      color: var(--ntum-danger);
      font-size: var(--ntum-font-size-small);
    }
  `,
})
export class NtumFormErrorMessageComponent {
  @Input() public messageId = `ntum-form-error-${++nextErrorMessageId}`;
  @Input() public message = '';
}
