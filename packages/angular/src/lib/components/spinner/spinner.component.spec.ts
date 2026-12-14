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
});
