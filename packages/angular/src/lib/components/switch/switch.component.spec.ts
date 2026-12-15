import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NtumSwitchComponent } from './switch.component';

@Component({
  imports: [NtumSwitchComponent, ReactiveFormsModule],
  template: `<ntum-switch
    label="Notifications"
    [formControl]="enabled"
    [required]="true"
    [error]="error"
  />`,
})
class TestHost {
  public readonly enabled = new FormControl(false, { nonNullable: true });
  public error: string | null = null;
}

@Component({
  imports: [NtumSwitchComponent, ReactiveFormsModule],
  template: `<ntum-switch
    label="Dark mode"
    name="darkMode"
    variant="setting"
    [formControl]="darkMode"
  />`,
})
class SettingHost {
  public readonly darkMode = new FormControl(false, { nonNullable: true });
}

@Component({
  imports: [NtumSwitchComponent, ReactiveFormsModule],
  template: `<ntum-switch label="Dark mode" [hideLabel]="true" [formControl]="darkMode" />`,
})
class CompactHost {
  public readonly darkMode = new FormControl(false, { nonNullable: true });
}

describe('NtumSwitchComponent', () => {
  it('uses a native checkbox with switch semantics and a boolean CVA', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('checkbox');
    expect(input.getAttribute('role')).toBe('switch');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Notifications *');
    expect(fixture.componentInstance.enabled.hasError('required')).toBe(true);

    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.enabled.value).toBe(true);
    fixture.componentInstance.enabled.setValue(false);
    expect(input.checked).toBe(false);
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.enabled.touched).toBe(true);
    fixture.componentInstance.enabled.disable();
    expect(input.disabled).toBe(true);
  });

  it('links error text to the switch', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.error = 'Enable notifications';
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const error = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  });

  it('supports the named setting variant used in preferences', async () => {
    await TestBed.configureTestingModule({ imports: [SettingHost] }).compileComponents();
    const fixture = TestBed.createComponent(SettingHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const row = fixture.nativeElement.querySelector('.ntum-switch-control') as HTMLElement;
    expect(input.name).toBe('darkMode');
    expect(input.getAttribute('role')).toBe('switch');
    expect(row.getAttribute('data-variant')).toBe('setting');
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Dark mode');
    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.darkMode.value).toBe(true);
    fixture.componentInstance.darkMode.disable();
    expect(input.disabled).toBe(true);
  });

  it('keeps an accessible name when its visible label is supplied by a field wrapper', async () => {
    await TestBed.configureTestingModule({ imports: [CompactHost] }).compileComponents();
    const fixture = TestBed.createComponent(CompactHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('aria-label')).toBe('Dark mode');
    expect(fixture.nativeElement.querySelector('label')).toBeNull();
  });
});
