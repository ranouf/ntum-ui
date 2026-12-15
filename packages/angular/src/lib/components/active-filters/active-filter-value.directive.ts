import { Directive, Input, TemplateRef, inject } from '@angular/core';

/** Renders a form filter value that cannot be represented by a plain string. */
@Directive({ selector: 'ng-template[controlName]', standalone: true })
export class NtumActiveFilterValueDirective {
  @Input() public controlName: string | readonly string[] = '';
  public readonly template = inject(TemplateRef<unknown>);
}
