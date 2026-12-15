import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';
import { NtumMenuComponent } from './menu.component';
import {
  NtumMenuContentComponent,
  NtumMenuItemComponent,
  NtumMenuSeparatorComponent,
  NtumMenuSubmenuComponent,
  NtumMenuTriggerComponent,
} from './menu-parts.component';

@Component({
  imports: [NtumMenuComponent],
  template: `<ntum-menu
    label="Project actions"
    [items]="[
      { id: 'edit', label: 'Edit' },
      { id: 'archive', label: 'Archive', disabled: true },
      { id: 'share', label: 'Share' },
    ]"
    (selected)="lastAction = $event"
  />`,
})
class TestHost {
  public lastAction = '';
}

@Component({
  imports: [
    NtumMenuComponent,
    NtumMenuTriggerComponent,
    NtumMenuContentComponent,
    NtumMenuItemComponent,
    NtumMenuSeparatorComponent,
    NtumMenuSubmenuComponent,
    NtumButtonComponent,
  ],
  template: `
    <ntum-menu label="More actions" (selected)="lastAction = $event">
      <ntum-menu-trigger>
        <ntum-button [variant]="outline">More actions</ntum-button>
      </ntum-menu-trigger>
      <ntum-menu-content>
        <ntum-menu-item [interactive]="false">Signed in as Ada</ntum-menu-item>
        <ntum-menu-separator />
        <ntum-menu-item id="edit" (click)="clicked = clicked + 1">Edit project</ntum-menu-item>
        <ntum-menu-submenu>
          <ntum-menu-item label="Share">Share</ntum-menu-item>
          <ntum-menu-content>
            <ntum-menu-item id="copy" (click)="clicked = clicked + 1">Copy link</ntum-menu-item>
          </ntum-menu-content>
        </ntum-menu-submenu>
      </ntum-menu-content>
    </ntum-menu>
  `,
})
class ProjectedHost {
  public readonly outline = NtumButtonVariant.Outline;
  public lastAction = '';
  public clicked = 0;
}

describe('NtumMenuComponent', () => {
  it('opens an action menu and emits a selected action', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-menu-trigger button',
    ) as HTMLButtonElement;
    const menu = fixture.nativeElement.querySelector('[role="menu"]') as HTMLElement;
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    trigger.click();
    fixture.detectChanges();
    expect(menu.hidden).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menu.querySelectorAll('[role="menuitem"]').length).toBe(3);
    expect(trigger.classList.contains('ntum-button--outline')).toBe(true);
    expect(
      (menu.querySelector('[role="menuitem"]') as HTMLButtonElement).classList.contains(
        'ntum-button--menu',
      ),
    ).toBe(true);
    expect((menu.querySelectorAll('button')[1] as HTMLButtonElement).disabled).toBe(true);
    (menu.querySelectorAll('button')[2] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.lastAction).toBe('share');
    expect(menu.hidden).toBe(true);
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-menu-trigger button',
    ) as HTMLButtonElement;
    const menu = fixture.nativeElement.querySelector('[role="menu"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(menu.hidden).toBe(true);
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(trigger);
  });

  it('renders projected rows in order and activates a nested submenu', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-menu-projected-trigger button',
    ) as HTMLButtonElement;
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    trigger.click();
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('.ntum-menu-list') as HTMLElement;
    expect(panel.children[0]?.textContent).toContain('Signed in as Ada');
    expect(panel.children[1]?.getAttribute('role')).toBe('separator');
    expect(panel.querySelectorAll(':scope > .ntum-menu-row').length).toBe(2);
    const share = panel.querySelector<HTMLButtonElement>('[role="menuitem"][aria-label="Share"]');
    expect(share?.getAttribute('aria-haspopup')).toBe('menu');
    share?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    const copy = panel.querySelector<HTMLButtonElement>('.ntum-menu-submenu [role="menuitem"]');
    expect(copy?.textContent).toContain('Copy link');
    copy?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.lastAction).toBe('copy');
    expect(fixture.componentInstance.clicked).toBe(1);
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });
});
