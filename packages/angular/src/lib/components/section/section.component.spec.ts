import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumSectionComponent } from './section.component';

@Component({
  imports: [NtumSectionComponent],
  template: '<ntum-section title="Reports" [level]="3"><p>Latest results</p></ntum-section>',
})
class TestHost {}

describe('NtumSectionComponent', () => {
  it('labels a region with a real heading and projected content', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const section = fixture.nativeElement.querySelector('section') as HTMLElement;
    const heading = section.querySelector('h3') as HTMLElement;
    expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.textContent).toBe('Reports');
    expect(section.textContent).toContain('Latest results');
  });
});
