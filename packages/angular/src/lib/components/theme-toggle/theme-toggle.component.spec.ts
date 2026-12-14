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

describe('NtumThemeToggleComponent', () => {
  it('announces the next action and emits the selected theme', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.theme).toBe('dark');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
  });
});
