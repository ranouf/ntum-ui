import { Directive, Input, TemplateRef, inject } from '@angular/core';

@Directive({ selector: 'ng-template[ntumTableHeader]', standalone: true })
export class NtumTableHeaderDirective {
  @Input('ntumTableHeader') public key = '';
  @Input() public width: string | null = null;
  @Input() public textAlign: 'left' | 'center' | 'right' = 'left';
  public readonly template = inject(TemplateRef<unknown>);
}

@Directive({ selector: 'ng-template[ntumTableCell]', standalone: true })
export class NtumTableCellDirective {
  @Input('ntumTableCell') public key = '';
  public readonly template = inject(TemplateRef<unknown>);
}

@Directive({ selector: 'ng-template[ntumTableActionHeader]', standalone: true })
export class NtumTableActionHeaderDirective {
  @Input() public width: string | null = null;
  public readonly template = inject(TemplateRef<unknown>);
}

@Directive({ selector: 'ng-template[ntumTableActionCell]', standalone: true })
export class NtumTableActionCellDirective {
  public readonly template = inject(TemplateRef<unknown>);
}

@Directive({ selector: 'ng-template[ntumTableRowDetail]', standalone: true })
export class NtumTableRowDetailDirective {
  public readonly template = inject(TemplateRef<unknown>);
}
