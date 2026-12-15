import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumFormErrorMessageComponent } from './form-error-message.component';

@Component({
  imports: [NtumFormErrorMessageComponent],
  template: `<ntum-form-error-message
    >Please enter a valid company email address.</ntum-form-error-message
  >`,
})
class ProjectedHost {}

describe('NtumFormErrorMessageComponent', () => {
  it('renders a named alert with a stable ID for a control description', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumFormErrorMessageComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumFormErrorMessageComponent);
    fixture.componentRef.setInput('messageId', 'email-error');
    fixture.componentRef.setInput('message', 'Enter a valid email address');
    fixture.detectChanges();
    const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alert.id).toBe('email-error');
    expect(alert.textContent).toBe('Enter a valid email address');
  });

  it('accepts projected message text and generates an ID when omitted', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alert.id).toMatch(/^ntum-form-error-\d+$/);
    expect(alert.textContent).toBe('Please enter a valid company email address.');
  });
});
