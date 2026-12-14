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
});
