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
    expect(nav.textContent).toContain('Total: 23');
    expect(buttons[0].disabled).toBe(true);
    expect(nav.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('1');
    buttons[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page).toBe(2);
    expect(nav.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('2');
    buttons[3].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page).toBe(3);
    expect(buttons[4].disabled).toBe(true);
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
    expect(nav.textContent).toContain('Total: 0');
    expect(nav.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('1');
    const buttons = nav.querySelectorAll('button');
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[buttons.length - 1].disabled).toBe(true);
  });

  it('offers a bounded page window and emits page-size changes', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumPaginationComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumPaginationComponent);
    fixture.componentInstance.totalItems = 1000;
    fixture.componentInstance.currentPage = 50;
    fixture.componentInstance.pageSizeOptions = [10, 25, 50];
    fixture.componentInstance.variant = 'fix';
    const pages: number[] = [];
    const sizes: number[] = [];
    fixture.componentInstance.pageChange.subscribe((value) => pages.push(value));
    fixture.componentInstance.pageSizeChange.subscribe((value) => sizes.push(value));
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.ntum-pagination-ellipsis')).toHaveLength(2);
    expect(root.querySelector('.ntum-pagination-shell--fix')).not.toBeNull();
    expect(root.querySelectorAll('.ntum-pagination-pages button').length).toBeLessThan(10);
    const select = root.querySelector('select')!;
    select.value = '25';
    select.dispatchEvent(new Event('change'));
    expect(sizes).toEqual([25]);
    root.querySelector<HTMLButtonElement>('button[aria-label="Page 51"]')?.click();
    expect(pages).toEqual([51]);
    const nav = root.querySelector('nav')!;
    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(pages).toEqual([51, 1]);
  });
});
