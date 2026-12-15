import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumPopoverComponent } from './popover.component';

@Component({
  imports: [NtumPopoverComponent],
  template:
    '<ntum-popover label="Project details" [(open)]="open"><p>Created today</p></ntum-popover>',
})
class TestHost {
  public open = false;
}

describe('NtumPopoverComponent', () => {
  it('opens a named panel and closes on Escape with focus restoration', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const panel = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    expect(trigger.classList.contains('ntum-button--outline')).toBe(true);
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.hidden).toBe(true);
    trigger.click();
    fixture.detectChanges();
    expect(panel.hidden).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(panel.getAttribute('aria-label')).toBe('Project details');
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(panel.hidden).toBe(true);
    expect(fixture.componentInstance.open).toBe(false);
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(trigger);
  });
});
