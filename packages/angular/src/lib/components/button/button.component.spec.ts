import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucidePlus, LucideSave } from '@lucide/angular';
import { renderStandalone } from '@ntum-ui/testing';
import { NtumButtonComponent } from './button.component';
import { NtumButtonSize, NtumButtonVariant } from './button.types';

@Component({
  imports: [NtumButtonComponent],
  template: `
    <ntum-button [icon]="saveIcon">Save</ntum-button>
    <ntum-button [icon]="plusIcon" label="Add item" (click)="count = count + 1" />
    <ntum-button [icon]="saveIcon" [loading]="true">Saving</ntum-button>
  `,
})
class ButtonHost {
  protected readonly saveIcon = LucideSave;
  protected readonly plusIcon = LucidePlus;
  public count = 0;
}

@Component({
  imports: [NtumButtonComponent],
  template: `<ntum-button [icon]="plusIcon" />`,
})
class UnlabelledIconHost {
  protected readonly plusIcon = LucidePlus;
}

describe('NtumButtonComponent', () => {
  it('uses a native button', async () => {
    const fixture = await renderStandalone(NtumButtonComponent);
    expect(fixture.nativeElement.querySelector('button')).not.toBeNull();
  });

  it('applies public variants, sizes and disabled state', async () => {
    const fixture = await renderStandalone(NtumButtonComponent, {
      variant: NtumButtonVariant.Outline,
      size: NtumButtonSize.Large,
      disabled: true,
      ariaPressed: true,
      ariaHaspopup: 'dialog',
      ariaExpanded: false,
      ariaControls: 'details-panel',
    });
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.classList.contains('ntum-button--outline')).toBe(true);
    expect(button.classList.contains('ntum-button--large')).toBe(true);
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe('details-panel');
  });

  it('renders Lucide icons with text or an accessible icon-only action', async () => {
    await TestBed.configureTestingModule({ imports: [ButtonHost] }).compileComponents();
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll(
      'ntum-button > button',
    ) as NodeListOf<HTMLButtonElement>;
    expect(buttons[0].querySelector('svg path')).not.toBeNull();
    expect(buttons[0].classList.contains('ntum-button--icon-only')).toBe(false);
    expect(buttons[1].querySelector('svg path')).not.toBeNull();
    expect(buttons[1].classList.contains('ntum-button--icon-only')).toBe(true);
    expect(buttons[1].getAttribute('aria-label')).toBe('Add item');
    buttons[1].click();
    expect(fixture.componentInstance.count).toBe(1);
    expect(buttons[2].disabled).toBe(true);
    expect(buttons[2].getAttribute('aria-busy')).toBe('true');
    expect(buttons[2].querySelector('.ntum-button-spinner')).not.toBeNull();
  });

  it('requires a name for an icon-only action', async () => {
    await TestBed.configureTestingModule({ imports: [UnlabelledIconHost] }).compileComponents();
    const fixture = TestBed.createComponent(UnlabelledIconHost);
    expect(() => fixture.detectChanges()).toThrow(/requires label/);
  });

  it('supports form button type and full width', async () => {
    const named = await renderStandalone(NtumButtonComponent, {
      type: 'submit',
      fullWidth: true,
    });
    const button = named.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.type).toBe('submit');
    expect(button.classList.contains('ntum-button--full-width')).toBe(true);
  });

  it('uses the semantic danger variant for destructive actions', async () => {
    const fixture = await renderStandalone(NtumButtonComponent, {
      variant: NtumButtonVariant.Danger,
    });
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.classList.contains('ntum-button--danger')).toBe(true);
  });

  it('supports accessible menu items through the menu variant', async () => {
    const fixture = await renderStandalone(NtumButtonComponent, {
      variant: NtumButtonVariant.Menu,
      nativeRole: 'menuitem',
      tabIndex: -1,
    });
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.classList.contains('ntum-button--menu')).toBe(true);
    expect(button.getAttribute('role')).toBe('menuitem');
    expect(button.tabIndex).toBe(-1);
  });

  it('supports the reference ghost variant for icon actions', async () => {
    const fixture = await renderStandalone(NtumButtonComponent, {
      variant: NtumButtonVariant.Ghost,
    });
    expect(
      (fixture.nativeElement.querySelector('button') as HTMLButtonElement).classList.contains(
        'ntum-button--ghost',
      ),
    ).toBe(true);
  });
});
