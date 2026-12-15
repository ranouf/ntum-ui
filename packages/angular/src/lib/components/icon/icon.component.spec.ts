import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucideBell, LucideMail, provideLucideIcons } from '@lucide/angular';
import { NtumIconComponent } from './icon.component';

@Component({
  imports: [NtumIconComponent],
  template: `
    <ntum-icon
      [icon]="bellIcon"
      [size]="24"
      [strokeWidth]="3"
      [decorative]="false"
      label="Alerts"
    />
    <ntum-icon [name]="mailIcon" variant="neutral" />
    <ntum-icon [icon]="bellIcon" variant="inverse" />
    <ntum-icon [icon]="bellIcon" variant="modal-header" />
    <ntum-icon [decorative]="false" label="Projected">★</ntum-icon>
  `,
})
class IconHost {
  protected readonly bellIcon = LucideBell;
  protected readonly mailIcon = LucideMail;
}

@Component({
  imports: [NtumIconComponent],
  template: `<ntum-icon name="bell" />`,
})
class NamedIconHost {}

describe('NtumIconComponent', () => {
  it('renders Lucide classes, sizes and themed variants while preserving projection', async () => {
    await TestBed.configureTestingModule({ imports: [IconHost] }).compileComponents();
    const fixture = TestBed.createComponent(IconHost);
    fixture.detectChanges();
    const icons = fixture.nativeElement.querySelectorAll(
      'ntum-icon .ntum-icon',
    ) as NodeListOf<HTMLElement>;
    expect(icons[0].querySelector('svg path')).not.toBeNull();
    expect(icons[0].style.getPropertyValue('--ntum-icon-size')).toBe('24px');
    expect(icons[0].querySelector('svg')?.getAttribute('stroke-width')).toBe('3');
    expect(icons[0].getAttribute('aria-label')).toBe('Alerts');
    expect(icons[1].querySelector('svg path')).not.toBeNull();
    expect(icons[1].getAttribute('data-variant')).toBe('neutral');
    expect(icons[2].getAttribute('data-variant')).toBe('inverse');
    expect(icons[3].getAttribute('data-variant')).toBe('modal-header');
    expect(icons[4].textContent?.trim()).toBe('★');
  });

  it('resolves registered Lucide string names', async () => {
    await TestBed.configureTestingModule({
      imports: [NamedIconHost],
      providers: [provideLucideIcons(LucideBell)],
    }).compileComponents();
    const fixture = TestBed.createComponent(NamedIconHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ntum-icon svg path')).not.toBeNull();
  });

  it('is hidden when decorative and named when meaningful', async () => {
    await TestBed.configureTestingModule({ imports: [NtumIconComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumIconComponent);
    fixture.detectChanges();
    const icon = fixture.nativeElement.querySelector('.ntum-icon') as HTMLSpanElement;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    fixture.componentRef.setInput('decorative', false);
    fixture.detectChanges();
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.hasAttribute('role')).toBe(false);
    fixture.componentRef.setInput('label', 'Warning');
    fixture.detectChanges();
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-label')).toBe('Warning');
  });
});
