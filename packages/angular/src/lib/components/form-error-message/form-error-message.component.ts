import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A visible validation message that can be referenced by aria-describedby. */
@Component({
  selector: 'ntum-form-error-message',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p [id]="messageId" role="alert">{{ message }}</p>`,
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
  @Input({ required: true }) public messageId!: string;
  @Input({ required: true }) public message!: string;
}
