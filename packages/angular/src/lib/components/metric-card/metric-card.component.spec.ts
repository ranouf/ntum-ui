import { TestBed } from '@angular/core/testing';
import { NtumMetricCardComponent } from './metric-card.component';

describe('NtumMetricCardComponent', () => {
  it('names the metric and keeps its trend readable as text', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumMetricCardComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumMetricCardComponent);
    fixture.componentRef.setInput('label', 'Open tasks');
    fixture.componentRef.setInput('value', 42);
    fixture.componentRef.setInput('change', '+12% this week');
    fixture.componentRef.setInput('trend', 'up');
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('section') as HTMLElement;
    expect(card.getAttribute('aria-label')).toBe('Open tasks');
    expect(card.textContent).toContain('42');
    expect(card.textContent).toContain('+12% this week');
  });
});
