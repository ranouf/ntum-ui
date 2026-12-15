import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumThemeToggleComponent } from './theme-toggle.component';

@Component({
  imports: [NtumThemeToggleComponent],
  template: '<ntum-theme-toggle [(theme)]="theme" />',
})
class TestHost {
  public theme: 'light' | 'dark' = 'light';
}

@Component({
  imports: [NtumThemeToggleComponent],
  template: '<ntum-theme-toggle variant="switch" [(theme)]="theme" />',
})
class SwitchHost extends TestHost {}

describe('NtumThemeToggleComponent', () => {
  it('announces the next action and emits the selected theme', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(button.classList.contains('ntum-button--outline')).toBe(true);
    expect(button.querySelector('svg')).not.toBeNull();
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.theme).toBe('dark');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('uses the Air Inuit switch track with Lucide icons and a named action', async () => {
    await TestBed.configureTestingModule({ imports: [SwitchHost] }).compileComponents();
    const fixture = TestBed.createComponent(SwitchHost);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(button.querySelector('.ntum-theme-track ntum-icon svg')).not.toBeNull();
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.theme).toBe('dark');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.querySelector('.ntum-theme-track--dark')).not.toBeNull();
  });
});
