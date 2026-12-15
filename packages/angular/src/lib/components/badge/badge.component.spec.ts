import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucideInfo } from '@lucide/angular';
import { NtumBadgeComponent } from './badge.component';

@Component({
  imports: [NtumBadgeComponent],
  template: `
    <ntum-badge label="Bulletin" variant="info" [icon]="infoIcon" />
    <ntum-badge label="Draft" variant="tag" />
    <ntum-badge label="All Staff" variant="tag" (remove)="removed = true" />
    <ntum-badge
      label="Disabled"
      variant="tag"
      [removable]="true"
      [disabled]="true"
      (remove)="removed = true"
    />
    <ntum-badge variant="muted">Projected label</ntum-badge>
  `,
})
class BadgeHost {
  protected readonly infoIcon = LucideInfo;
  public removed = false;
}

describe('NtumBadgeComponent', () => {
  it('renders reference variants, label fallback, Lucide icon and removable tag', async () => {
    await TestBed.configureTestingModule({ imports: [BadgeHost] }).compileComponents();
    const fixture = TestBed.createComponent(BadgeHost);
    fixture.detectChanges();
    const badges = fixture.nativeElement.querySelectorAll(
      'ntum-badge .ntum-badge',
    ) as NodeListOf<HTMLElement>;
    expect(badges[0].textContent?.trim()).toBe('Bulletin');
    expect(badges[0].querySelector('svg path')).not.toBeNull();
    expect(badges[0].getAttribute('data-variant')).toBe('info');
    expect(badges[1].textContent?.trim()).toBe('Draft');
    expect(badges[1].querySelector('button')).toBeNull();
    const remove = badges[2].querySelector('button') as HTMLButtonElement;
    expect(remove.getAttribute('aria-label')).toBe('Remove All Staff');
    remove.click();
    expect(fixture.componentInstance.removed).toBe(true);
    expect((badges[3].querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    expect(badges[4].textContent?.trim()).toBe('Projected label');
  });

  it('shows the requested semantic status without adding an interactive role', async () => {
    await TestBed.configureTestingModule({ imports: [NtumBadgeComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumBadgeComponent);
    fixture.componentRef.setInput('variant', 'success');
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('span') as HTMLSpanElement;
    expect(badge.classList.contains('ntum-badge--success')).toBe(true);
    expect(badge.hasAttribute('role')).toBe(false);
  });
});
