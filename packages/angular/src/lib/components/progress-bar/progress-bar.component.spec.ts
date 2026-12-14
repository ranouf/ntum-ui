import { TestBed } from '@angular/core/testing';
import { NtumProgressBarComponent } from './progress-bar.component';

describe('NtumProgressBarComponent', () => {
  it('bounds the visual and announced values together', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumProgressBarComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumProgressBarComponent);
    fixture.componentInstance.label = 'Upload';
    fixture.componentInstance.value = 150;
    fixture.detectChanges();
    const bar = fixture.nativeElement.querySelector('[role="progressbar"]') as HTMLElement;
    expect(bar.getAttribute('aria-label')).toBe('Upload');
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect((bar.querySelector('.ntum-progress-fill') as HTMLElement).style.width).toBe('100%');
    fixture.componentRef.setInput('value', -5);
    fixture.detectChanges();
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
  });
});
