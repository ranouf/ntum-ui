import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumTitleComponent } from './title.component';

@Component({
  imports: [NtumTitleComponent],
  template: '<ntum-title variant="card" [level]="3">Projected title</ntum-title>',
})
class ProjectedHost {}

describe('NtumTitleComponent', () => {
  it('uses the requested native heading level', async () => {
    await TestBed.configureTestingModule({ imports: [NtumTitleComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumTitleComponent);
    fixture.componentRef.setInput('text', 'Overview');
    fixture.componentRef.setInput('level', 3);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('h3') as HTMLElement).textContent).toBe('Overview');
  });

  it('projects reference titles and applies the card variant', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const heading = fixture.nativeElement.querySelector('h3') as HTMLHeadingElement;
    expect(heading.textContent).toBe('Projected title');
    expect(heading.dataset['variant']).toBe('card');
  });
});
