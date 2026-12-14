import { TestBed } from '@angular/core/testing';
import { NtumChartComponent } from './chart.component';

describe('NtumChartComponent', () => {
  it('shows each value in text while scaling visual bars', async () => {
    await TestBed.configureTestingModule({ imports: [NtumChartComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumChartComponent);
    fixture.componentRef.setInput('label', 'Project tasks');
    fixture.componentRef.setInput('points', [
      { label: 'Atlas', value: 10 },
      { label: 'Boreal', value: 5 },
    ]);
    fixture.detectChanges();
    const figure = fixture.nativeElement.querySelector('figure') as HTMLElement;
    expect(figure.querySelector('figcaption')?.textContent).toBe('Project tasks');
    const rows = figure.querySelectorAll('li');
    expect(rows[0].textContent).toContain('Atlas');
    expect(rows[0].textContent).toContain('10');
    expect((rows[0].querySelector('.ntum-chart-bar') as HTMLElement).style.width).toBe('100%');
    expect((rows[1].querySelector('.ntum-chart-bar') as HTMLElement).style.width).toBe('50%');
  });
});
