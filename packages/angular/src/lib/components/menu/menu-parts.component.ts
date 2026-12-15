import {
  Component,
  ContentChild,
  ContentChildren,
  ElementRef,
  EventEmitter,
  forwardRef,
  inject,
  Input,
  Output,
  QueryList,
  TemplateRef,
  ViewChild,
} from '@angular/core';

export interface NtumMenuNode {
  item?: NtumMenuItemComponent;
  separator?: boolean;
  children: NtumMenuNode[];
}

@Component({
  selector: 'ntum-menu-trigger',
  standalone: true,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumMenuTriggerComponent {
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;
}

@Component({
  selector: 'ntum-menu-item',
  standalone: true,
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class NtumMenuItemComponent {
  public readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  @Input() public id: string | null = null;
  @Input() public label: string | null = null;
  @Input() public disabled = false;
  @Input() public interactive = true;
  @Output() public readonly itemSelect = new EventEmitter<void>();
  @ViewChild('content', { static: true }) public template?: TemplateRef<unknown>;

  public activate(): void {
    if (this.disabled || !this.interactive) return;
    this.itemSelect.emit();
    this.element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
}

@Component({
  selector: 'ntum-menu-separator',
  standalone: true,
  template: '',
})
export class NtumMenuSeparatorComponent {
  public readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}

@Component({
  selector: 'ntum-menu-submenu',
  standalone: true,
  template: '<ng-content />',
})
export class NtumMenuSubmenuComponent {
  public readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  @ContentChild(NtumMenuItemComponent, { descendants: false })
  public trigger?: NtumMenuItemComponent;
  @ContentChild(forwardRef(() => NtumMenuContentComponent), { descendants: false })
  public content?: NtumMenuContentComponent;
}

@Component({
  selector: 'ntum-menu-content',
  standalone: true,
  template: '<ng-content />',
})
export class NtumMenuContentComponent {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  @ContentChildren(NtumMenuItemComponent, { descendants: true })
  public items?: QueryList<NtumMenuItemComponent>;
  @ContentChildren(NtumMenuSeparatorComponent, { descendants: true })
  public separators?: QueryList<NtumMenuSeparatorComponent>;
  @ContentChildren(forwardRef(() => NtumMenuSubmenuComponent), { descendants: true })
  public submenus?: QueryList<NtumMenuSubmenuComponent>;

  public get nodes(): NtumMenuNode[] {
    const directItems = new Map(
      (this.items?.toArray() ?? [])
        .filter((item) => item.element.parentElement === this.element)
        .map((item) => [item.element, { item, children: [] } as NtumMenuNode]),
    );
    const directSeparators = new Map(
      (this.separators?.toArray() ?? [])
        .filter((separator) => separator.element.parentElement === this.element)
        .map((separator) => [separator.element, { separator: true, children: [] } as NtumMenuNode]),
    );
    const directSubmenus = new Map(
      (this.submenus?.toArray() ?? [])
        .filter((submenu) => submenu.element.parentElement === this.element)
        .map((submenu) => [
          submenu.element,
          { item: submenu.trigger, children: submenu.content?.nodes ?? [] } as NtumMenuNode,
        ]),
    );
    return Array.from(this.element.children)
      .map(
        (element) =>
          directItems.get(element as HTMLElement) ??
          directSeparators.get(element as HTMLElement) ??
          directSubmenus.get(element as HTMLElement),
      )
      .filter((node): node is NtumMenuNode => !!node);
  }
}
