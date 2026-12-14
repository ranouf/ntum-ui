import { TestBed } from '@angular/core/testing';
import { NtumTitleComponent } from './title.component';

describe('NtumTitleComponent', () => {
  it('uses the requested native heading level', async () => {
    await TestBed.configureTestingModule({ imports: [NtumTitleComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumTitleComponent);
    fixture.componentRef.setInput('text', 'Overview');
    fixture.componentRef.setInput('level', 3);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('h3') as HTMLElement).textContent).toBe('Overview');
  });
});
