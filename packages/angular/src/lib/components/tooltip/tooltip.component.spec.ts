import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumTooltipComponent } from './tooltip.component';

@Component({
  imports: [NtumTooltipComponent],
  template: '<ntum-tooltip text="Opens the guide">Help</ntum-tooltip>',
})
class TestHost {}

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
});
