import { TestBed } from '@angular/core/testing';
import { NtumDrawerComponent } from './drawer.component';

describe('NtumDrawerComponent', () => {
  it('opens a named side panel and closes from its named control', async () => {
    await TestBed.configureTestingModule({ imports: [NtumDrawerComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumDrawerComponent);
    fixture.componentRef.setInput('title', 'Project settings');
    fixture.componentRef.setInput('side', 'left');
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(dialog.classList.contains('ntum-drawer--left')).toBe(true);
    expect(dialog.getAttribute('aria-labelledby')).toBe(dialog.querySelector('h2')?.id);
    const dismissed = vi.fn();
    fixture.componentInstance.dismissed.subscribe(dismissed);
    const close = dialog.querySelector('ntum-button > button') as HTMLButtonElement;
    expect(close.classList.contains('ntum-button--outline')).toBe(true);
    expect(close.querySelector('svg')).not.toBeNull();
    close.click();
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    expect(dismissed).toHaveBeenCalledOnce();
  });
});
