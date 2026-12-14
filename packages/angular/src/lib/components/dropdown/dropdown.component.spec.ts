import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumDropdownComponent } from './dropdown.component';

@Component({
  imports: [NtumDropdownComponent],
  template: `<ntum-dropdown
    label="Region choice"
    [options]="[
      { value: 'north', label: 'North' },
      { value: 'central', label: 'Central', disabled: true },
      { value: 'south', label: 'South' },
    ]"
    [(value)]="region"
  />`,
})
class TestHost {
  public region = 'north';
}

describe('NtumDropdownComponent', () => {
  it('renders a named single-choice listbox and updates selection', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-dropdown-trigger',
    ) as HTMLButtonElement;
    const list = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
    expect(trigger.getAttribute('aria-label')).toBe('Region choice');
    expect(trigger.textContent?.trim()).toBe('North');
    trigger.click();
    fixture.detectChanges();
    expect(list.hidden).toBe(false);
    expect(list.querySelectorAll('[role="option"]').length).toBe(3);
    expect((list.querySelectorAll('button')[1] as HTMLButtonElement).disabled).toBe(true);
    (list.querySelectorAll('button')[2] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.region).toBe('south');
    expect(trigger.textContent?.trim()).toBe('South');
    expect(list.hidden).toBe(true);
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-dropdown-trigger',
    ) as HTMLButtonElement;
    const list = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(list.hidden).toBe(true);
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(trigger);
  });
});
