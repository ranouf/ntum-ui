import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideMoon } from '@lucide/angular';
import { NtumFieldComponent } from './field.component';
import { NtumSwitchComponent } from '../switch/switch.component';

@Component({
  imports: [NtumFieldComponent],
  template: `
    <ntum-field
      label="Project code"
      forId="project-code"
      hint="Use 3 to 8 letters"
      [required]="true"
    >
      <input id="project-code" aria-describedby="project-code-hint" />
    </ntum-field>
  `,
})
class TestHost {}

@Component({
  imports: [NtumFieldComponent, NtumSwitchComponent, ReactiveFormsModule],
  template: `
    <ntum-field label="Email address" description="Used for notifications" [icon]="moonIcon">
      <span ntumFieldLabelAction>Optional action</span>
      <input [formControl]="email" id="email-address" />
    </ntum-field>
    <ntum-field
      label="Dark mode"
      description="Use the dark theme"
      variant="setting"
      [icon]="moonIcon"
    >
      <ntum-switch label="Dark mode" [hideLabel]="true" [formControl]="darkMode" />
    </ntum-field>
  `,
})
class ReferenceHost {
  public readonly moonIcon = LucideMoon;
  public readonly email = new FormControl('', { validators: Validators.required });
  public readonly darkMode = new FormControl(false, { nonNullable: true });
}

describe('NtumFieldComponent', () => {
  it('associates the projected control with its visible label and hint', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const hint = fixture.nativeElement.querySelector('#project-code-hint') as HTMLElement;
    expect(input.labels?.[0]?.textContent?.trim()).toBe('Project code *');
    expect(input.getAttribute('aria-describedby')).toBe(hint.id);
    expect(hint.textContent).toBe('Use 3 to 8 letters');
  });

  it('derives a projected control ID and required state and renders the setting layout', async () => {
    await TestBed.configureTestingModule({ imports: [ReferenceHost] }).compileComponents();
    const fixture = TestBed.createComponent(ReferenceHost);
    fixture.detectChanges();
    const fields = fixture.nativeElement.querySelectorAll('ntum-field') as NodeListOf<HTMLElement>;
    const emailInput = fields[0]!.querySelector('input') as HTMLInputElement;
    const settingInput = fields[1]!.querySelector('input') as HTMLInputElement;
    expect(emailInput.labels?.[0]?.textContent?.trim()).toBe('Email address *');
    expect(fields[0]?.querySelector('.ntum-field-label-action')?.textContent).toContain(
      'Optional action',
    );
    expect(fields[0]?.querySelector('.ntum-field-description')?.textContent).toBe(
      'Used for notifications',
    );
    expect(fields[0]?.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    expect(fields[1]?.querySelector('.ntum-field')?.getAttribute('data-variant')).toBe('setting');
    expect(settingInput.labels?.[0]?.textContent?.trim()).toBe('Dark mode');
  });
});
