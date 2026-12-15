import { TestBed } from '@angular/core/testing';
import { NtumSpinnerComponent } from './spinner.component';

describe('NtumSpinnerComponent', () => {
  it('announces loading while hiding the decorative ring', async () => {
    await TestBed.configureTestingModule({ imports: [NtumSpinnerComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumSpinnerComponent);
    fixture.componentInstance.label = 'Saving profile';
    fixture.componentInstance.size = 'small';
    fixture.detectChanges();
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(status.getAttribute('aria-label')).toBe('Saving profile');
    expect(status.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(status.querySelector('.ntum-spinner-ring--small')).not.toBeNull();
  });

  it('can be decorative inside an already announced loading region', async () => {
    await TestBed.configureTestingModule({ imports: [NtumSpinnerComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumSpinnerComponent);
    fixture.componentRef.setInput('decorative', true);
    fixture.detectChanges();
    const spinner = fixture.nativeElement.querySelector('.ntum-spinner') as HTMLElement;
    expect(spinner.getAttribute('aria-hidden')).toBe('true');
    expect(spinner.hasAttribute('role')).toBe(false);
    expect(spinner.hasAttribute('aria-label')).toBe(false);
    expect(spinner.querySelector('.ntum-spinner-ring')).not.toBeNull();
  });
});
