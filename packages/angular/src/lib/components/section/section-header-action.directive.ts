import { Directive, TemplateRef, inject } from '@angular/core';

/** Projects an action into the section header without moving it in the DOM. */
@Directive({ selector: 'ng-template[ntumSectionHeaderAction]', standalone: true })
export class NtumSectionHeaderActionDirective {
  public readonly template = inject(TemplateRef<unknown>);
}
