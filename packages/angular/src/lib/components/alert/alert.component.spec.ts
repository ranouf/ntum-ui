import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucideInfo } from '@lucide/angular';
import { vi } from 'vitest';
import { NtumAlertComponent } from './alert.component';

@Component({
  imports: [NtumAlertComponent],
  template: '<ntum-alert title="Save failed" variant="danger">Retry later.</ntum-alert>',
})
class TestHost {}

describe('NtumAlertComponent', () => {
  it('announces an error and displays projected guidance', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alert.textContent).toContain('Save failed');
    expect(alert.textContent).toContain('Retry later.');
  });

  it('supports reference tones, a Lucide icon and a named dismiss action', async () => {
    await TestBed.configureTestingModule({ imports: [NtumAlertComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumAlertComponent);
    fixture.componentRef.setInput('title', 'Notice');
    fixture.componentRef.setInput('variant', 'error');
    fixture.componentRef.setInput('icon', LucideInfo);
    fixture.componentRef.setInput('dismissible', true);
    const dismissed = vi.fn();
    fixture.componentInstance.dismissed.subscribe(dismissed);
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alert.classList.contains('ntum-alert--danger')).toBe(true);
    expect(alert.querySelector('svg')).not.toBeNull();
    const close = alert.querySelector('button') as HTMLButtonElement;
    expect(close.getAttribute('aria-label')).toBe('Dismiss alert');
    close.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(dismissed).toHaveBeenCalledOnce();
  });

  it('closes after the configured delay and cancels the timer when destroyed', async () => {
    vi.useFakeTimers();
    try {
      await TestBed.configureTestingModule({ imports: [NtumAlertComponent] }).compileComponents();
      const fixture = TestBed.createComponent(NtumAlertComponent);
      fixture.componentRef.setInput('delayClose', 100);
      const dismissed = vi.fn();
      fixture.componentInstance.dismissed.subscribe(dismissed);
      fixture.detectChanges();
      vi.advanceTimersByTime(100);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
      expect(dismissed).toHaveBeenCalledOnce();

      const removed = TestBed.createComponent(NtumAlertComponent);
      removed.componentRef.setInput('delayClose', 100);
      const removedDismissed = vi.fn();
      removed.componentInstance.dismissed.subscribe(removedDismissed);
      removed.detectChanges();
      removed.destroy();
      vi.advanceTimersByTime(100);
      expect(removedDismissed).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
