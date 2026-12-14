import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumPaginationComponent } from './pagination.component';

@Component({
  imports: [NtumPaginationComponent],
  template: `<ntum-pagination
    label="Projects pages"
    [totalItems]="23"
    [pageSize]="10"
    [page]="page"
    (pageChange)="page = $event"
  />`,
})
class TestHost {
  public page = 1;
}

describe('NtumPaginationComponent', () => {
  it('exposes a named navigation region and emits bounded page changes', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    const buttons = nav.querySelectorAll('button');
    expect(nav.getAttribute('aria-label')).toBe('Projects pages');
    expect(nav.textContent).toContain('Page 1 of 3');
    expect(buttons[0].disabled).toBe(true);
    buttons[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page).toBe(2);
    expect(nav.textContent).toContain('Page 2 of 3');
    buttons[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page).toBe(3);
    expect(buttons[1].disabled).toBe(true);
    buttons[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page).toBe(2);
  });

  it('keeps an empty collection on page one and disables navigation', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumPaginationComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumPaginationComponent);
    fixture.componentInstance.page = 99;
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    expect(nav.textContent).toContain('Page 1 of 1');
    expect([...nav.querySelectorAll('button')].every((button) => button.disabled)).toBe(true);
  });
});
