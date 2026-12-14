import { TestBed } from '@angular/core/testing';
import { NtumButtonGroupComponent } from './button-group.component';

describe('NtumButtonGroupComponent', () => {
  it('provides an accessible group name and orientation', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumButtonGroupComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumButtonGroupComponent);
    fixture.componentRef.setInput('label', 'Editor actions');
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('[role="group"]') as HTMLDivElement;
    expect(group.getAttribute('aria-label')).toBe('Editor actions');
    expect(group.classList.contains('ntum-button-group--vertical')).toBe(true);
  });
});
