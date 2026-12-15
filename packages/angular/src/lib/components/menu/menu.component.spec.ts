import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumMenuComponent } from './menu.component';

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
});
