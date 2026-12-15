import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  NtumDropdownComponent,
  NtumDropdownContentComponent,
  NtumDropdownHeaderComponent,
  NtumDropdownItemComponent,
  NtumDropdownTriggerComponent,
} from './dropdown.component';

@Component({
  imports: [NtumDropdownComponent],
  template: `<ntum-dropdown
    label="Region choice"
    [options]="[
      { value: 'north', label: 'North' },
      { value: 'central', label: 'Central', disabled: true },
      { value: 'south', label: 'South' },
    ]"
    [(value)]="region"
  />`,
})
class TestHost {
  public region = 'north';
}

@Component({
  imports: [
    ReactiveFormsModule,
    NtumDropdownComponent,
    NtumDropdownContentComponent,
    NtumDropdownHeaderComponent,
    NtumDropdownItemComponent,
    NtumDropdownTriggerComponent,
  ],
  template: `
    <ntum-dropdown
      label="Team"
      placeholder="Team"
      [multiple]="true"
      [maxItemSelected]="2"
      [closeOnSelect]="false"
      [formControl]="teams"
    >
      <ntum-dropdown-trigger>Teams</ntum-dropdown-trigger>
      <ntum-dropdown-content>
        <ntum-dropdown-header>Choose teams</ntum-dropdown-header>
        <ntum-dropdown-item [value]="1" label="North">North team</ntum-dropdown-item>
        <ntum-dropdown-item [value]="2" label="South">South team</ntum-dropdown-item>
        <ntum-dropdown-item [value]="3" label="West">West team</ntum-dropdown-item>
      </ntum-dropdown-content>
    </ntum-dropdown>
  `,
})
class ProjectedHost {
  public readonly teams = new FormControl<number[]>([], { nonNullable: true });
}

@Component({
  imports: [
    ReactiveFormsModule,
    NtumDropdownComponent,
    NtumDropdownContentComponent,
    NtumDropdownItemComponent,
  ],
  template: `
    <ntum-dropdown placeholder="Choose region" [formControl]="region">
      <ntum-dropdown-content>
        <ntum-dropdown-item [value]="1" label="North team">North team</ntum-dropdown-item>
        <ntum-dropdown-item [value]="2" label="South team">South team</ntum-dropdown-item>
      </ntum-dropdown-content>
    </ntum-dropdown>
  `,
})
class ProjectedSingleHost {
  public readonly region = new FormControl<number | null>(2);
}

describe('NtumDropdownComponent', () => {
  it('renders a named single-choice listbox and updates selection', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-dropdown-trigger',
    ) as HTMLButtonElement;
    const list = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
    expect(trigger.getAttribute('aria-label')).toBe('Region choice');
    expect(trigger.textContent?.trim()).toBe('North');
    trigger.click();
    fixture.detectChanges();
    expect(list.hidden).toBe(false);
    expect(list.querySelectorAll('[role="option"]').length).toBe(3);
    expect((list.querySelectorAll('button')[1] as HTMLButtonElement).disabled).toBe(true);
    (list.querySelectorAll('button')[2] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.region).toBe('south');
    expect(trigger.textContent?.trim()).toBe('South');
    expect(list.hidden).toBe(true);
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-dropdown-trigger',
    ) as HTMLButtonElement;
    const list = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(list.hidden).toBe(true);
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(trigger);
  });

  it('writes typed projected values to a form and limits multiple selection', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-dropdown-trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    const options = Array.from(
      fixture.nativeElement.querySelectorAll('[role="option"]'),
    ) as HTMLButtonElement[];
    expect(options).toHaveLength(3);
    expect(fixture.nativeElement.querySelector('.ntum-dropdown-header').textContent).toContain(
      'Choose teams',
    );
    options[0]?.click();
    fixture.detectChanges();
    options[1]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.teams.value).toEqual([1, 2]);
    expect(options[2]?.disabled).toBe(true);
    options[0]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.teams.value).toEqual([2]);
    expect(options[2]?.disabled).toBe(false);
  });

  it('shows the display label for a selected typed value', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectedSingleHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedSingleHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.ntum-dropdown-trigger',
    ) as HTMLButtonElement;
    expect(trigger.textContent).toContain('South team');
    trigger.click();
    fixture.detectChanges();
    const north = fixture.nativeElement.querySelector('[role="option"]') as HTMLButtonElement;
    north.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.region.value).toBe(1);
    expect(trigger.textContent).toContain('North team');
  });
});
