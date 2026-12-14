import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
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
});
