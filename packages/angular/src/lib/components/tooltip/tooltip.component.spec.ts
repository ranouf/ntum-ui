import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumButtonComponent } from '../button/button.component';
import { NtumTooltipComponent, NtumTooltipTriggerDirective } from './tooltip.component';

@Component({
  imports: [NtumTooltipComponent],
  template: '<ntum-tooltip text="Opens the guide">Help</ntum-tooltip>',
})
class TestHost {}

@Component({
  imports: [NtumTooltipComponent, NtumTooltipTriggerDirective, NtumButtonComponent],
  template: `
    <p id="existing-help">Existing help</p>
    <ntum-tooltip #detail variant="warning">Manager approval required.</ntum-tooltip>
    <ntum-button [ntumTooltipTrigger]="detail">Review details</ntum-button>
    <button [ntumTooltipTrigger]="detail" aria-describedby="existing-help">Other trigger</button>
  `,
})
class ExternalTestHost {}

describe('NtumTooltipComponent', () => {
  it('shows the described hint on focus and hides it on Escape', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('.ntum-tooltip-trigger') as HTMLElement;
    const hint = fixture.nativeElement.querySelector('[role="tooltip"]') as HTMLElement;
    expect(trigger.getAttribute('aria-describedby')).toBe(hint.id);
    expect(hint.hidden).toBe(true);
    trigger.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(hint.hidden).toBe(false);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(hint.hidden).toBe(true);
    trigger.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();
    expect(hint.hidden).toBe(true);
    trigger.dispatchEvent(new Event('mouseleave'));
    trigger.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();
    expect(hint.hidden).toBe(false);
  });

  it('links a separate projected tooltip to native and NtumUI buttons', async () => {
    await TestBed.configureTestingModule({ imports: [ExternalTestHost] }).compileComponents();
    const fixture = TestBed.createComponent(ExternalTestHost);
    fixture.detectChanges();
    const tip = fixture.nativeElement.querySelector('[role="tooltip"]') as HTMLElement;
    const button = fixture.nativeElement.querySelector('ntum-button button') as HTMLButtonElement;
    const native = fixture.nativeElement.querySelector(
      'button[aria-describedby^="existing-help"]',
    ) as HTMLButtonElement;
    expect(button.getAttribute('aria-describedby')).toBe(tip.id);
    expect(native.getAttribute('aria-describedby')).toBe(`existing-help ${tip.id}`);
    expect(tip.textContent?.trim()).toBe('Manager approval required.');
    expect(tip.classList.contains('ntum-tooltip--warning')).toBe(true);
    expect(tip.hidden).toBe(true);

    button.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.detectChanges();
    expect(tip.hidden).toBe(false);
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(tip.hidden).toBe(true);
    button.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    button.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    fixture.detectChanges();
    expect(tip.hidden).toBe(false);
  });
});
