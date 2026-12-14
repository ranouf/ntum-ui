import { TestBed } from '@angular/core/testing';
import { NtumFieldValueComponent } from './field-value.component';

describe('NtumFieldValueComponent', () => {
  it('pairs a label with a value and supplies an empty fallback', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumFieldValueComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumFieldValueComponent);
    fixture.componentRef.setInput('label', 'Owner');
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('dt') as HTMLElement).textContent).toBe('Owner');
    expect((fixture.nativeElement.querySelector('dd') as HTMLElement).textContent).toBe('—');
    fixture.componentRef.setInput('value', 'Ada');
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('dd') as HTMLElement).textContent).toBe('Ada');
  });
});
