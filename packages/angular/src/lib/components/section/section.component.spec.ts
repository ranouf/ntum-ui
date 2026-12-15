import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucideMail } from '@lucide/angular';
import { NtumSectionComponent } from './section.component';
import { NtumSectionHeaderActionDirective } from './section-header-action.directive';

@Component({
  imports: [NtumSectionComponent],
  template: '<ntum-section title="Reports" [level]="3"><p>Latest results</p></ntum-section>',
})
class TestHost {}

@Component({
  imports: [NtumSectionComponent, NtumSectionHeaderActionDirective],
  template: `
    <ntum-section title="Messages" variant="plain" [icon]="icon">
      <ng-template ntumSectionHeaderAction><button type="button">See all</button></ng-template>
      <p>Recent messages</p>
    </ntum-section>
    <ntum-section [showHeader]="false"><p>Body only</p></ntum-section>
  `,
})
class ReferenceHost {
  public icon = LucideMail;
}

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

  it('renders the reference plain variant with a projected header action', async () => {
    await TestBed.configureTestingModule({ imports: [ReferenceHost] }).compileComponents();
    const fixture = TestBed.createComponent(ReferenceHost);
    fixture.detectChanges();
    const sections = fixture.nativeElement.querySelectorAll('section') as NodeListOf<HTMLElement>;
    const first = sections[0];
    expect(first.dataset['variant']).toBe('plain');
    expect(first.querySelector('h2')?.textContent).toBe('Messages');
    expect(first.querySelector('ntum-icon svg')).not.toBeNull();
    expect(first.querySelector('header button')?.textContent).toBe('See all');
    expect(first.getAttribute('aria-labelledby')).toBe(first.querySelector('h2')?.id);
    expect(sections[1]?.querySelector('header')).toBeNull();
    expect(sections[1]?.hasAttribute('aria-labelledby')).toBe(false);
  });
});
