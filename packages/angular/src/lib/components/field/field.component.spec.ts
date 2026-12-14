import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumFieldComponent } from './field.component';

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
});
