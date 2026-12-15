import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumLanguageSwitcherComponent } from './language-switcher.component';

@Component({
  imports: [NtumLanguageSwitcherComponent],
  template: '<ntum-language-switcher [languages]="languages" [(value)]="language" />',
})
class TestHost {
  public languages = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
  ];
  public language = 'en';
}

@Component({
  imports: [NtumLanguageSwitcherComponent],
  template: `
    <ntum-language-switcher variant="pill" [languages]="languages" [(value)]="language" />
    <ntum-language-switcher variant="inline" [languages]="languages" [(value)]="language" />
  `,
})
class VariantHost extends TestHost {}

describe('NtumLanguageSwitcherComponent', () => {
  it('uses a labelled native selector and emits the chosen code', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    expect(label.htmlFor).toBe(select.id);
    expect(select.value).toBe('en');
    select.value = 'fr';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.componentInstance.language).toBe('fr');
  });

  it('renders shared Button language choices in pill and reversed inline order', async () => {
    await TestBed.configureTestingModule({ imports: [VariantHost] }).compileComponents();
    const fixture = TestBed.createComponent(VariantHost);
    fixture.detectChanges();
    const groups = fixture.nativeElement.querySelectorAll(
      '[role="group"]',
    ) as NodeListOf<HTMLElement>;
    expect(groups.length).toBe(2);
    expect(groups[0]?.getAttribute('aria-label')).toBe('Language');
    const pillButtons = groups[0]?.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    expect(Array.from(pillButtons, (button) => button.textContent?.trim())).toEqual(['EN', 'FR']);
    expect(pillButtons[0]?.classList.contains('ntum-button')).toBe(true);
    expect(pillButtons[0]?.getAttribute('aria-pressed')).toBe('true');
    expect(
      Array.from(groups[1]?.querySelectorAll('button') ?? [], (button) =>
        button.textContent?.trim(),
      ),
    ).toEqual(['FR', 'EN']);
    pillButtons[1]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.language).toBe('fr');
    expect(groups[0]?.querySelector('button[aria-pressed="true"]')?.textContent?.trim()).toBe('FR');
  });
});
