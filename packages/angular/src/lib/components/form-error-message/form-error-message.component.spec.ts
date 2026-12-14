import { TestBed } from '@angular/core/testing';
import { NtumFormErrorMessageComponent } from './form-error-message.component';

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
});
