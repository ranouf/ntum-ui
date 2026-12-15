import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumStepperComponent } from './stepper.component';

@Component({
  imports: [NtumStepperComponent],
  template: `<ntum-stepper
    label="Checkout progress"
    [steps]="[
      { id: 'cart', label: 'Cart' },
      { id: 'shipping', label: 'Shipping' },
      { id: 'payment', label: 'Payment' },
    ]"
    [(currentId)]="currentId"
  />`,
})
class TestHost {
  public currentId = 'shipping';
}

describe('NtumStepperComponent', () => {
  it('marks the current step and emits navigation only to completed steps', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    expect(nav.getAttribute('aria-label')).toBe('Checkout progress');
    expect(nav.querySelectorAll('ol > li').length).toBe(3);
    expect(nav.querySelector('[aria-current="step"]')?.textContent).toBe('Shipping');
    expect(nav.querySelectorAll('button').length).toBe(1);
    expect(nav.querySelector('button')?.classList.contains('ntum-button--outline')).toBe(true);
    (nav.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.currentId).toBe('cart');
    expect(nav.querySelector('[aria-current="step"]')?.textContent).toBe('Cart');
    expect(nav.querySelectorAll('button').length).toBe(0);
  });
});
