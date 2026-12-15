import { TestBed } from '@angular/core/testing';
import { LucideUsers } from '@lucide/angular';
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

  it('renders reference support text, Lucide icon and inline variant', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumMetricCardComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumMetricCardComponent);
    fixture.componentRef.setInput('label', 'Unread users');
    fixture.componentRef.setInput('value', 12);
    fixture.componentRef.setInput('icon', LucideUsers);
    fixture.componentRef.setInput('supportText', 'Needs follow-up');
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('section') as HTMLElement;
    expect(card.querySelector('ntum-icon svg')).not.toBeNull();
    expect(card.textContent).toContain('Needs follow-up');
    fixture.componentRef.setInput('variant', 'inline');
    fixture.detectChanges();
    expect(card.dataset['variant']).toBe('inline');
    expect(card.querySelector('ntum-icon')).toBeNull();
    expect(card.querySelector('.ntum-metric-support')).toBeNull();
  });
});
