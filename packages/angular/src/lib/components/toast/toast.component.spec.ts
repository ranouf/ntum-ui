import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumToastComponent } from './toast.component';

@Component({
  imports: [NtumToastComponent],
  template:
    '<ntum-toast title="Saved" message="Profile updated" variant="success" [(visible)]="visible" (dismissed)="dismissed = true" />',
})
class TestHost {
  public visible = true;
  public dismissed = false;
}

describe('NtumToastComponent', () => {
  it('announces a notification and lets the user dismiss it', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(status.textContent).toContain('Profile updated');
    const dismiss = status.querySelector('ntum-button > button') as HTMLButtonElement;
    expect(dismiss.classList.contains('ntum-button--outline')).toBe(true);
    expect(dismiss.classList.contains('ntum-button--icon-only')).toBe(true);
    expect(dismiss.querySelector('svg')).not.toBeNull();
    dismiss.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.visible).toBe(false);
    expect(fixture.componentInstance.dismissed).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
  });
});
