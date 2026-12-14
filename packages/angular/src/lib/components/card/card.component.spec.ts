import { TestBed } from '@angular/core/testing';
import { NtumCardComponent } from './card.component';

describe('NtumCardComponent', () => {
  it('provides a neutral surface without an unnecessary landmark', async () => {
    await TestBed.configureTestingModule({ imports: [NtumCardComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumCardComponent);
    fixture.componentRef.setInput('variant', 'raised');
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('.ntum-card') as HTMLDivElement;
    expect(card.classList.contains('ntum-card--raised')).toBe(true);
    expect(card.hasAttribute('role')).toBe(false);
  });
});
