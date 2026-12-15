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

  it('supports reference totals, percentage tone and full-width variant', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumProgressBarComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumProgressBarComponent);
    fixture.componentRef.setInput('label', 'Messages read');
    fixture.componentRef.setInput('value', 83);
    fixture.componentRef.setInput('max', 120);
    fixture.componentRef.setInput('variant', 'max');
    fixture.detectChanges();
    const bar = fixture.nativeElement.querySelector('[role="progressbar"]') as HTMLElement;
    expect(bar.getAttribute('aria-valuenow')).toBe('83');
    expect(bar.getAttribute('aria-valuemax')).toBe('120');
    expect(bar.classList.contains('ntum-progress--warning')).toBe(true);
    expect(
      parseFloat((bar.querySelector('.ntum-progress-fill') as HTMLElement).style.width),
    ).toBeCloseTo((83 / 120) * 100, 3);
    expect(fixture.nativeElement.textContent).toContain('83 / 120');
    expect(fixture.nativeElement.textContent).toContain('69%');
    expect(fixture.nativeElement.querySelector('.ntum-progress-layout--max')).not.toBeNull();
  });
});
